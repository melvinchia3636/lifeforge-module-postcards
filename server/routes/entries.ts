import { desc, eq } from 'drizzle-orm'
import { createSelectSchema } from 'drizzle-orm/zod'
import z from 'zod'

import type { FileStorage, StagedFile } from '@lifeforge/file-storage'
import { LocationSchema } from '@lifeforge/server-utils'

import forge from '../forge'
import { postcards, type PostcardLocation } from '../schema.drizzle'
import { isValidCurrencyCode, normalizeCurrencyCode } from '../utils/currency'
import { tokenMatches } from '../utils/token'

const THUMBNAIL_SIZE = '400x0'

const postcardLocationSchema = LocationSchema.extend({
  name: z.string().trim().min(1)
})

const postcardDto = createSelectSchema(postcards)
  .omit({ acquisition_location: true, location: true })
  .extend({
    location: postcardLocationSchema.nullable(),
    acquisition_location: postcardLocationSchema.nullable()
  })

const postcardInputDto = postcardDto
  .pick({
    size: true,
    material: true,
    location: true,
    is_location: true,
    acquisition_method: true
  })
  .extend({
    topic: z.string().max(512).nullable(),
    acquisition_location: postcardLocationSchema.nullable(),
    acquired_date: z.iso.date(),
    price: z.number().nonnegative('Price must be non-negative').nullable(),
    currency: z
      .string()
      .refine(isValidCurrencyCode, 'Invalid currency code')
      .nullable()
  })

const ingestInputDto = z.object({
  token: z.string().min(1),
  size: postcardInputDto.shape.size,
  material: postcardInputDto.shape.material,
  location: z
    .union([postcardLocationSchema, z.string()])
    .nullable()
    .optional(),
  is_location: z
    .union([z.boolean(), z.enum(['true', 'false'])])
    .optional(),
  topic: z.string().max(512).nullable().optional(),
  acquisition_location: z
    .union([postcardLocationSchema, z.string()])
    .nullable()
    .optional(),
  acquisition_method: postcardInputDto.shape.acquisition_method.optional(),
  acquired_date: postcardInputDto.shape.acquired_date,
  price: z.union([z.number(), z.string()]).nullable().optional(),
  currency: z
    .string()
    .refine(
      value => value.trim() === '' || isValidCurrencyCode(value),
      'Invalid currency code'
    )
    .nullable()
    .optional()
})

type ImageMedia = StagedFile | string | undefined

function isImageMedia(value: ImageMedia): value is StagedFile {
  return typeof value === 'object'
}

function parseIngestLocation(
  value: string | z.infer<typeof postcardLocationSchema>
) {
  if (typeof value !== 'string') {
    return value
  }

  try {
    const parsed = postcardLocationSchema.safeParse(JSON.parse(value))

    return parsed.success ? parsed.data : null
  } catch {
    return null
  }
}

function parseIngestIsLocation(
  value: boolean | 'true' | 'false' | undefined
): boolean {
  if (typeof value === 'boolean') {
    return value
  }

  return value !== 'false'
}

function getSubjectValidationError(
  isLocation: boolean,
  location: PostcardLocation | null,
  topic: string | null
): string | null {
  const trimmedTopic = topic?.trim() ?? ''

  if (isLocation) {
    if (!location) {
      return 'Location is required when postcard represents a location'
    }

    if (trimmedTopic) {
      return 'Topic is only allowed when postcard represents a topic'
    }

    return null
  }

  if (!trimmedTopic) {
    return 'Topic is required when postcard represents a topic'
  }

  if (location) {
    return 'Location is only allowed when postcard represents a location'
  }

  return null
}

function parseIngestPrice(
  value: string | number | null | undefined
): number | null | undefined {
  if (value === undefined || value === null || value === '') {
    return null
  }

  const parsed = typeof value === 'number' ? value : Number(value)

  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined
}

function getPricingValidationError(
  acquisitionMethod: string | null | undefined,
  price: number | null | undefined,
  currency: string | null | undefined
): string | null {
  if (acquisitionMethod === 'bought') {
    if (price === null || price === undefined || price <= 0) {
      return 'Price must be greater than 0 when acquisition method is bought'
    }

    if (currency === null || currency === undefined || currency.trim() === '') {
      return 'Currency is required when acquisition method is bought'
    }

    return null
  }

  if (
    (price !== null && price !== undefined) ||
    (currency !== null && currency !== undefined && currency.trim() !== '')
  ) {
    return 'Price and currency are only allowed when acquisition method is bought'
  }

  return null
}

function validateImageMedia(value: ImageMedia, label: string): string | null {
  if (value === undefined || value === 'keep') {
    return null
  }

  if (value === 'removed') {
    return `${label} is required`
  }

  if (typeof value === 'string') {
    return `Invalid ${label.toLowerCase()}`
  }

  if (!value.mimeType.startsWith('image/')) {
    return `${label} must be an image file`
  }

  return null
}

function getAspectRatio(
  thumbs: Array<{ size: string; width: number; height: number }>
): number | null {
  const thumb =
    thumbs.find(item => item.size === THUMBNAIL_SIZE) ?? thumbs[0]

  if (!thumb || thumb.width <= 0 || thumb.height <= 0) {
    return null
  }

  return Number((thumb.width / thumb.height).toFixed(4))
}

type StoreImagesResult =
  | {
      ok: true
      frontKey: string
      backKey: string
      aspectRatio: number | null
    }
  | { ok: false; message: string }

async function storePostcardImages(
  storage: FileStorage,
  frontImage: ImageMedia,
  backImage: ImageMedia
): Promise<StoreImagesResult> {
  if (!isImageMedia(frontImage) || !isImageMedia(backImage)) {
    return { ok: false, message: 'Both front and back images are required' }
  }

  if (
    !frontImage.mimeType.startsWith('image/') ||
    !backImage.mimeType.startsWith('image/')
  ) {
    return { ok: false, message: 'Both images must be image files' }
  }

  const frontRef = await storage.save({
    file: frontImage,
    thumbs: [THUMBNAIL_SIZE]
  })
  const backRef = await storage.save({
    file: backImage,
    thumbs: [THUMBNAIL_SIZE]
  })

  if (!frontRef || !backRef) {
    if (frontRef) {
      await storage.delete(frontRef.key)
    }

    if (backRef) {
      await storage.delete(backRef.key)
    }

    return { ok: false, message: 'Failed to save postcard images' }
  }

  return {
    ok: true,
    frontKey: frontRef.key,
    backKey: backRef.key,
    aspectRatio: getAspectRatio(frontRef.thumbs)
  }
}

export const list = forge
  .query({
    description:
      'Get paginated postcards with optional size/material filters, search query, and sidebar counts',
    input: {
      query: z.object({
        page: z.string().default('1'),
        query: z.string().optional(),
        size: postcardDto.shape.size.optional(),
        material: postcardDto.shape.material.optional(),
        acquisition_method: postcardDto.shape.acquisition_method.optional()
      })
    },
    output: {
      OK: z.object({
        items: z.array(postcardDto),
        page: z.number(),
        totalPages: z.number(),
        totalItems: z.number(),
        counts: z.object({
          total: z.number(),
          sizes: z.object({
            '5': z.number(),
            '6': z.number(),
            '7': z.number()
          }),
          materials: z.object({
            paper: z.number(),
            metal: z.number(),
            wood: z.number()
          }),
          acquisition_methods: z.object({
            bought: z.number(),
            free: z.number(),
            gifted: z.number()
          })
        })
      })
    }
  })
  .callback(
    async ({
      db,
      query: { page, query, size, material, acquisition_method },
      response
    }) => {
      const parsedPage = Math.max(1, parseInt(page, 10) || 1)

      const PER_PAGE = 20

      const normalizedQuery = query?.trim().toLowerCase() ?? ''

      const entries = await db
        .select()
        .from(postcards)
        .orderBy(desc(postcards.acquired_date), desc(postcards.created))

      const counts = {
        total: entries.length,
        sizes: { '5': 0, '6': 0, '7': 0 },
        materials: { paper: 0, metal: 0, wood: 0 },
        acquisition_methods: { bought: 0, free: 0, gifted: 0 }
      }

      for (const entry of entries) {
        counts.sizes[entry.size] += 1
        counts.materials[entry.material] += 1

        if (entry.acquisition_method) {
          counts.acquisition_methods[entry.acquisition_method] += 1
        }
      }

      const filteredEntries = entries.filter(entry => {
        const matchesFilters =
          (!size || entry.size === size) &&
          (!material || entry.material === material) &&
          (!acquisition_method ||
            entry.acquisition_method === acquisition_method)

        const matchesQuery =
          normalizedQuery === '' ||
          entry.location?.name.toLowerCase().includes(normalizedQuery) ||
          entry.location?.formattedAddress
            .toLowerCase()
            .includes(normalizedQuery) ||
          entry.topic?.toLowerCase().includes(normalizedQuery) ||
          entry.acquisition_location?.name
            .toLowerCase()
            .includes(normalizedQuery) ||
          entry.acquisition_location?.formattedAddress
            .toLowerCase()
            .includes(normalizedQuery) ||
          entry.acquired_date.includes(normalizedQuery)

        return matchesFilters && matchesQuery
      })

      const totalItems = filteredEntries.length
      const totalPages = Math.ceil(totalItems / PER_PAGE)
      const currentPage = totalPages > 0 ? Math.min(parsedPage, totalPages) : 1

      const items = filteredEntries.slice(
        (currentPage - 1) * PER_PAGE,
        currentPage * PER_PAGE
      )

      return response.ok({
        items,
        page: currentPage,
        totalPages,
        totalItems,
        counts
      })
    }
  )

export const create = forge
  .mutation({
    description: 'Create a new postcard',
    input: {
      body: postcardInputDto
    },
    media: {
      front_image: { optional: false },
      back_image: { optional: false }
    },
    output: {
      CREATED: postcardDto
    }
  })
  .callback(
    async ({
      db,
      body,
      media,
      core: { storage },
      response
    }) => {
      const subjectError = getSubjectValidationError(
        body.is_location,
        body.location,
        body.topic
      )

      if (subjectError) {
        return response.badRequest(subjectError)
      }

      const pricingError = getPricingValidationError(
        body.acquisition_method,
        body.price,
        body.currency
      )

      if (pricingError) {
        return response.badRequest(pricingError)
      }

      const savedImages = await storePostcardImages(
        storage,
        media.front_image,
        media.back_image
      )

      if (!savedImages.ok) {
        return response.badRequest(savedImages.message)
      }

      const [created] = await db
        .insert(postcards)
        .values({
          front_image: savedImages.frontKey,
          back_image: savedImages.backKey,
          aspect_ratio: savedImages.aspectRatio,
          size: body.size,
          material: body.material,
          is_location: body.is_location,
          location: body.is_location ? body.location : null,
          topic: body.is_location ? null : (body.topic?.trim() ?? null),
          acquisition_location: body.acquisition_location,
          acquisition_method: body.acquisition_method,
          acquired_date: body.acquired_date,
          price: body.price,
          currency: normalizeCurrencyCode(body.currency)
        })
        .returning()

      if (!created) {
        await storage.delete(savedImages.frontKey)
        await storage.delete(savedImages.backKey)

        return response.badRequest('Failed to create postcard')
      }

      return response.created(created)
    }
  )

export const ingest = forge
  .mutation({
    description: 'Create a new postcard using an ingest token',
    noAuth: true,
    encrypted: false,
    rateLimit: false,
    input: {
      body: ingestInputDto
    },
    media: {
      front_image: { optional: false },
      back_image: { optional: false }
    },
    output: {
      CREATED: postcardDto
    }
  })
  .callback(
    async ({
      db,
      body,
      media,
      core: { storage },
      response
    }) => {
      const settings = await db.query.settings.findFirst()

      if (!settings || !tokenMatches(body.token, settings.ingest_token_hash)) {
        return response.unauthorized()
      }

      const isLocation = parseIngestIsLocation(body.is_location)

      let location: z.infer<typeof postcardLocationSchema> | null = null

      if (
        body.location !== undefined &&
        body.location !== null &&
        body.location !== ''
      ) {
        location = parseIngestLocation(body.location)

        if (!location) {
          return response.badRequest('Invalid location')
        }
      }

      const topic = body.topic?.trim() || null

      const subjectError = getSubjectValidationError(
        isLocation,
        location,
        topic
      )

      if (subjectError) {
        return response.badRequest(subjectError)
      }

      let acquisitionLocation: z.infer<typeof postcardLocationSchema> | null =
        null

      if (
        body.acquisition_location !== undefined &&
        body.acquisition_location !== null &&
        body.acquisition_location !== ''
      ) {
        const parsedAcquisitionLocation = parseIngestLocation(
          body.acquisition_location
        )

        if (!parsedAcquisitionLocation) {
          return response.badRequest('Invalid acquisition location')
        }

        acquisitionLocation = parsedAcquisitionLocation
      }

      const price = parseIngestPrice(body.price)

      if (price === undefined) {
        return response.badRequest('Invalid price')
      }

      const acquisitionMethod = body.acquisition_method ?? null

      const pricingError = getPricingValidationError(
        acquisitionMethod,
        price,
        body.currency
      )

      if (pricingError) {
        return response.badRequest(pricingError)
      }

      const savedImages = await storePostcardImages(
        storage,
        media.front_image,
        media.back_image
      )

      if (!savedImages.ok) {
        return response.badRequest(savedImages.message)
      }

      const [created] = await db
        .insert(postcards)
        .values({
          front_image: savedImages.frontKey,
          back_image: savedImages.backKey,
          aspect_ratio: savedImages.aspectRatio,
          size: body.size,
          material: body.material,
          is_location: isLocation,
          location: isLocation ? location : null,
          topic: isLocation ? null : topic,
          acquisition_location: acquisitionLocation,
          acquisition_method: acquisitionMethod,
          acquired_date: body.acquired_date,
          price,
          currency: normalizeCurrencyCode(body.currency)
        })
        .returning()

      if (!created) {
        await storage.delete(savedImages.frontKey)
        await storage.delete(savedImages.backKey)

        return response.badRequest('Failed to create postcard')
      }

      return response.created(created)
    }
  )

export const update = forge
  .mutation({
    description: 'Update an existing postcard',
    input: {
      query: z.object({
        id: forge.existsIn(z.string(), postcards)
      }),
      body: postcardInputDto
    },
    media: {
      front_image: { optional: true },
      back_image: { optional: true }
    },
    output: {
      OK: postcardDto
    }
  })
  .callback(
    async ({
      db,
      query: { id },
      body,
      media,
      core: { storage },
      response
    }) => {
      const [current] = await db
        .select()
        .from(postcards)
        .where(eq(postcards.id, id))

      if (!current) {
        return response.notFound()
      }

      const subjectError = getSubjectValidationError(
        body.is_location,
        body.location,
        body.topic
      )

      if (subjectError) {
        return response.badRequest(subjectError)
      }

      const pricingError = getPricingValidationError(
        body.acquisition_method,
        body.price,
        body.currency
      )

      if (pricingError) {
        return response.badRequest(pricingError)
      }

      const validationError =
        validateImageMedia(media.front_image, 'Front image') ??
        validateImageMedia(media.back_image, 'Back image')

      if (validationError) {
        return response.badRequest(validationError)
      }

      let frontImage = current.front_image
      let backImage = current.back_image
      let aspectRatio = current.aspect_ratio

      const newKeys: string[] = []

      if (isImageMedia(media.front_image)) {
        const frontRef = await storage.save({
          file: media.front_image,
          thumbs: [THUMBNAIL_SIZE]
        })

        if (!frontRef) {
          return response.badRequest('Failed to save front image')
        }

        frontImage = frontRef.key
        aspectRatio = getAspectRatio(frontRef.thumbs)
        newKeys.push(frontRef.key)
      }

      if (isImageMedia(media.back_image)) {
        const backRef = await storage.save({
          file: media.back_image,
          thumbs: [THUMBNAIL_SIZE]
        })

        if (!backRef) {
          await Promise.all(newKeys.map(key => storage.delete(key)))

          return response.badRequest('Failed to save back image')
        }

        backImage = backRef.key
        newKeys.push(backRef.key)
      }

      const [updated] = await db
        .update(postcards)
        .set({
          front_image: frontImage,
          back_image: backImage,
          aspect_ratio: aspectRatio,
          size: body.size,
          material: body.material,
          is_location: body.is_location,
          location: body.is_location ? body.location : null,
          topic: body.is_location ? null : (body.topic?.trim() ?? null),
          acquisition_location: body.acquisition_location,
          acquisition_method: body.acquisition_method,
          acquired_date: body.acquired_date,
          price: body.price,
          currency: normalizeCurrencyCode(body.currency),
          updated: new Date()
        })
        .where(eq(postcards.id, id))
        .returning()

      if (!updated) {
        await Promise.all(newKeys.map(key => storage.delete(key)))

        return response.notFound()
      }

      const replacedKeys = [
        ...(current.front_image !== frontImage ? [current.front_image] : []),
        ...(current.back_image !== backImage ? [current.back_image] : [])
      ]

      await Promise.all(replacedKeys.map(key => storage.delete(key)))

      return response.ok(updated)
    }
  )

export const remove = forge
  .mutation({
    description: 'Delete a postcard and its images',
    input: {
      query: z.object({
        id: forge.existsIn(z.string(), postcards)
      })
    },
    output: {
      NO_CONTENT: true
    }
  })
  .callback(
    async ({
      db,
      query: { id },
      core: { storage },
      response
    }) => {
      const [current] = await db
        .select()
        .from(postcards)
        .where(eq(postcards.id, id))

      if (!current) {
        return response.notFound()
      }

      await db.delete(postcards).where(eq(postcards.id, id))

      await Promise.all([
        storage.delete(current.front_image),
        storage.delete(current.back_image)
      ])

      return response.noContent()
    }
  )
