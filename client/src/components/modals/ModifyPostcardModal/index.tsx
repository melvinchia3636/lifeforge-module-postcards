import { zodResolver } from '@hookform/resolvers/zod'
import dayjs from 'dayjs'
import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import z from 'zod'

import { useForgeMutation } from '@lifeforge/api'
import { useModuleTranslation } from '@lifeforge/localization'
import {
  CurrencyCodeField,
  CurrencyField,
  DateField,
  FileField,
  FormModal,
  ListboxField,
  LocationField,
  SwitchField,
  TextField,
  convertFormFileFieldData,
  fileValueSchema,
  getFormFileFieldInitialData
} from '@lifeforge/ui'

import {
  ACQUISITION_METHODS,
  ACQUISITION_METHOD_ICONS,
  MODULE_NAMESPACE,
  POSTCARD_IMAGE_MIME_TYPES,
  POSTCARD_MATERIALS,
  POSTCARD_MATERIAL_ICONS,
  POSTCARD_SIZES
} from '@/constants'
import { forgeAPI } from '@/manifest'
import type { Postcard } from '@/types'
import { isValidCurrencyCode } from '@/utils/currency'

const EMPTY_LOCATION = {
  name: '',
  formattedAddress: '',
  location: {
    latitude: 0,
    longitude: 0
  }
}

function ModifyPostcardModal({
  data: { type, initialData },
  onClose
}: {
  data: {
    type: 'create' | 'update'
    initialData?: Postcard
  }
  onClose: () => void
}) {
  const { t } = useModuleTranslation()

  const isEdit = type === 'update'

  const createMutation = useForgeMutation(forgeAPI.entries.create, {
    action: 'create',
    queryKey: forgeAPI.key
  })

  const updateMutation = useForgeMutation(
    forgeAPI.entries.update.input({ id: initialData?.id ?? '' }),
    {
      action: 'update',
      queryKey: forgeAPI.key
    }
  )

  const schema = z.object({
    front_image: fileValueSchema.superRefine((value, ctx) => {
      if (value.type === 'empty') {
        ctx.addIssue({
          code: 'custom',
          message: t('validation.frontImageRequired')
        })
      }
    }),
    back_image: fileValueSchema.superRefine((value, ctx) => {
      if (value.type === 'empty') {
        ctx.addIssue({
          code: 'custom',
          message: t('validation.backImageRequired')
        })
      }
    }),
    size: z.enum(POSTCARD_SIZES),
    material: z.enum(POSTCARD_MATERIALS),
    is_location: z.boolean(),
    location: z
      .object({
        name: z.string(),
        formattedAddress: z.string(),
        location: z.object({
          latitude: z.number(),
          longitude: z.number()
        })
      })
      .nullable(),
    topic: z.string().nullable(),
    acquisition_location: z
      .object({
        name: z.string(),
        formattedAddress: z.string(),
        location: z.object({
          latitude: z.number(),
          longitude: z.number()
        })
      })
      .nullable(),
    acquisition_method: z.enum(ACQUISITION_METHODS),
    acquired_date: z.date(t('validation.acquiredDateRequired')),
    price: z
      .number()
      .nullable()
      .refine(
        value => value === null || value >= 0,
        t('validation.priceInvalid')
      ),
    currency: z.string().refine(
      value =>
        value.trim() === '' || isValidCurrencyCode(value),
      t('validation.currencyInvalid')
    )
  }).superRefine((values, ctx) => {
    if (values.is_location) {
      if (!values.location || values.location.name.trim() === '') {
        ctx.addIssue({
          code: 'custom',
          path: ['location'],
          message: t('validation.locationRequired')
        })
      }
    } else if (!values.topic || values.topic.trim() === '') {
      ctx.addIssue({
        code: 'custom',
        path: ['topic'],
        message: t('validation.topicRequired')
      })
    }

    if (values.acquisition_method !== 'bought') {
      return
    }

    if (values.price === null || values.price === 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['price'],
        message: t('validation.priceRequired')
      })
    }

    if (values.currency.trim() === '') {
      ctx.addIssue({
        code: 'custom',
        path: ['currency'],
        message: t('validation.currencyRequired')
      })
    }
  })

  const form = useForm({
    defaultValues: {
      front_image: getFormFileFieldInitialData(
        forgeAPI,
        initialData as Record<string, unknown> | undefined,
        initialData?.front_image
      ),
      back_image: getFormFileFieldInitialData(
        forgeAPI,
        initialData as Record<string, unknown> | undefined,
        initialData?.back_image
      ),
      size: initialData?.size ?? POSTCARD_SIZES[0],
      material: initialData?.material ?? POSTCARD_MATERIALS[0],
      is_location: initialData?.is_location ?? true,
      location:
        initialData?.location ??
        (initialData?.is_location === false ? null : EMPTY_LOCATION),
      topic: initialData?.topic ?? '',
      acquisition_location: initialData?.acquisition_location ?? null,
      acquisition_method: initialData?.acquisition_method ?? 'bought',
      acquired_date: initialData?.acquired_date
        ? dayjs(initialData.acquired_date).toDate()
        : dayjs().toDate(),
      price: initialData?.price ?? null,
      currency: initialData?.currency ?? ''
    },
    mode: 'all',
    resolver: zodResolver(schema)
  })

  const isLocation = useWatch({
    control: form.control,
    name: 'is_location'
  })

  const acquisitionMethod = useWatch({
    control: form.control,
    name: 'acquisition_method'
  })

  const currencyCode = useWatch({
    control: form.control,
    name: 'currency'
  })

  useEffect(() => {
    if (isLocation) {
      form.setValue('topic', '')
    } else {
      form.setValue('location', null)
    }
  }, [isLocation, form])

  useEffect(() => {
    if (acquisitionMethod !== 'bought') {
      form.setValue('price', null)
      form.setValue('currency', '')
    }
  }, [acquisitionMethod, form])

  const sizeOptions = POSTCARD_SIZES.map(size => ({
    text: t(`sizes.${size}`),
    value: size
  }))

  const materialOptions = POSTCARD_MATERIALS.map(material => ({
    text: t(`materials.${material}`),
    value: material,
    icon: POSTCARD_MATERIAL_ICONS[material]
  }))

  const acquisitionMethodOptions = ACQUISITION_METHODS.map(method => ({
    text: t(`acquisitionMethods.${method}`),
    value: method,
    icon: ACQUISITION_METHOD_ICONS[method]
  }))

  const handleSubmit = async (values: z.infer<typeof schema>) => {
    const payload = {
      front_image: convertFormFileFieldData(values.front_image),
      back_image: convertFormFileFieldData(values.back_image),
      size: values.size,
      material: values.material,
      is_location: values.is_location,
      location: values.is_location ? values.location : null,
      topic: values.is_location ? null : (values.topic?.trim() || null),
      acquisition_location:
        values.acquisition_location &&
        values.acquisition_location.name.trim() !== ''
          ? values.acquisition_location
          : null,
      acquisition_method: values.acquisition_method,
      acquired_date: dayjs(values.acquired_date).format('YYYY-MM-DD'),
      price:
        values.acquisition_method !== 'bought' ||
        values.price === null ||
        values.price === 0
          ? null
          : values.price,
      currency:
        values.acquisition_method !== 'bought' ||
        values.currency.trim() === ''
          ? null
          : values.currency.trim().toUpperCase()
    }

    if (isEdit) {
      await updateMutation.mutateAsync(payload)

      return
    }

    await createMutation.mutateAsync(payload)
  }

  return (
    <FormModal
      form={form}
      submissionConfig={{
        template: type,
        handler: handleSubmit
      }}
      uiConfig={{
        icon: isEdit ? 'tabler:pencil' : 'tabler:plus',
        namespace: MODULE_NAMESPACE,
        title: `postcard.${type}`,
        onClose
      }}
    >
      <FileField
        required
        control={form.control}
        icon="tabler:photo"
        label="frontImage"
        mimeTypes={POSTCARD_IMAGE_MIME_TYPES}
        name="front_image"
      />
      <FileField
        required
        control={form.control}
        icon="tabler:photo"
        label="backImage"
        mimeTypes={POSTCARD_IMAGE_MIME_TYPES}
        name="back_image"
      />
      <ListboxField
        required
        control={form.control}
        icon="tabler:ruler-measure"
        label="size"
        name="size"
        options={sizeOptions}
      />
      <ListboxField
        required
        control={form.control}
        icon="tabler:palette"
        label="material"
        name="material"
        options={materialOptions}
      />
      <SwitchField
        control={form.control}
        icon="tabler:map-pin"
        label="isLocation"
        name="is_location"
      />
      {isLocation ? (
        <LocationField
          required
          control={form.control}
          icon="tabler:map-pin"
          label="location"
          name="location"
        />
      ) : (
        <TextField
          required
          control={form.control}
          icon="tabler:tag"
          label="topic"
          name="topic"
          placeholder={t('inputs.topicPlaceholder')}
        />
      )}
      <LocationField
        control={form.control}
        icon="tabler:shopping-bag"
        label="acquisitionLocation"
        name="acquisition_location"
      />
      <ListboxField
        required
        control={form.control}
        icon="tabler:tag"
        label="acquisitionMethod"
        name="acquisition_method"
        options={acquisitionMethodOptions}
      />
      <DateField
        required
        control={form.control}
        icon="tabler:calendar"
        label="acquiredDate"
        name="acquired_date"
      />
      {acquisitionMethod === 'bought' && (
        <>
          <CurrencyField
            required
            control={form.control}
            icon="tabler:currency-dollar"
            label="price"
            name="price"
            prefix={currencyCode || undefined}
          />
          <CurrencyCodeField
            required
            control={form.control}
            icon="tabler:currency-dollar"
            label="currency"
            name="currency"
          />
        </>
      )}
    </FormModal>
  )
}

export default ModifyPostcardModal
