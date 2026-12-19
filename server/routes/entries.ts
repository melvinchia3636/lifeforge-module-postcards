import { desc, eq } from 'drizzle-orm'
import { createSelectSchema } from 'drizzle-orm/zod'
import z from 'zod'

import type { StagedFile } from '@lifeforge/file-storage'
import { LocationSchema } from '@lifeforge/server-utils'

import forge from '../forge'
import { postcards } from '../schema.drizzle'

const THUMBNAIL_SIZE = '600x0'

const postcardLocationSchema = LocationSchema.extend({
  name: z.string().trim().min(1)
})

const postcardDto = createSelectSchema(postcards)
  .omit({ location: true })
  .extend({
    location: postcardLocationSchema
  })

const postcardInputDto = postcardDto
  .pick({
    size: true,
    material: true,
    location: true
  })
  .extend({
    acquired_date: z.iso.date()
  })

type ImageMedia = StagedFile | string | undefined

function isImageMedia(value: ImageMedia): value is StagedFile {
  return typeof value === 'object'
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

export const list = forge
  .query({
    description: 'Get all postcards, newest acquisition date first',
    output: {
      OK: z.array(postcardDto)
    }
  })
  .callback(async ({ db, response }) => {
    const entries = await db
      .select()
      .from(postcards)
      .orderBy(desc(postcards.acquired_date), desc(postcards.created))

    return response.ok(entries)
  })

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
      const frontImage = media.front_image
      const backImage = media.back_image

      if (!isImageMedia(frontImage) || !isImageMedia(backImage)) {
        return response.badRequest('Both front and back images are required')
      }

      if (
        !frontImage.mimeType.startsWith('image/') ||
        !backImage.mimeType.startsWith('image/')
      ) {
        return response.badRequest('Both images must be image files')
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

        return response.badRequest('Failed to save postcard images')
      }

      const [created] = await db
        .insert(postcards)
        .values({
          front_image: frontRef.key,
          back_image: backRef.key,
          size: body.size,
          material: body.material,
          location: body.location,
          acquired_date: body.acquired_date
        })
        .returning()

      if (!created) {
        await storage.delete(frontRef.key)
        await storage.delete(backRef.key)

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

      const validationError =
        validateImageMedia(media.front_image, 'Front image') ??
        validateImageMedia(media.back_image, 'Back image')

      if (validationError) {
        return response.badRequest(validationError)
      }

      let frontImage = current.front_image
      let backImage = current.back_image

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
          size: body.size,
          material: body.material,
          location: body.location,
          acquired_date: body.acquired_date,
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
