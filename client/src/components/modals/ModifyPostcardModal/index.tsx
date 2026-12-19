import { zodResolver } from '@hookform/resolvers/zod'
import dayjs from 'dayjs'
import { useForm } from 'react-hook-form'
import z from 'zod'

import { useForgeMutation } from '@lifeforge/api'
import { useModuleTranslation } from '@lifeforge/localization'
import {
  DateField,
  FileField,
  FormModal,
  ListboxField,
  LocationField,
  convertFormFileFieldData,
  fileValueSchema,
  getFormFileFieldInitialData
} from '@lifeforge/ui'

import {
  MODULE_NAMESPACE,
  POSTCARD_IMAGE_MIME_TYPES,
  POSTCARD_MATERIALS,
  POSTCARD_SIZES
} from '@/constants'
import { forgeAPI } from '@/manifest'
import type { Postcard } from '@/types'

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
    location: z.object({
      name: z.string().trim().min(1, t('validation.locationRequired')),
      formattedAddress: z.string(),
      location: z.object({
        latitude: z.number(),
        longitude: z.number()
      })
    }),
    acquired_date: z.date(t('validation.acquiredDateRequired'))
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
      location: initialData?.location ?? EMPTY_LOCATION,
      acquired_date: initialData?.acquired_date
        ? dayjs(initialData.acquired_date).toDate()
        : dayjs().toDate()
    },
    mode: 'all',
    resolver: zodResolver(schema)
  })

  const sizeOptions = POSTCARD_SIZES.map(size => ({
    text: t(`sizes.${size}`),
    value: size
  }))

  const materialOptions = POSTCARD_MATERIALS.map(material => ({
    text: t(`materials.${material}`),
    value: material
  }))

  const handleSubmit = async (values: z.infer<typeof schema>) => {
    const payload = {
      front_image: convertFormFileFieldData(values.front_image),
      back_image: convertFormFileFieldData(values.back_image),
      size: values.size,
      material: values.material,
      location: values.location,
      acquired_date: dayjs(values.acquired_date).format('YYYY-MM-DD')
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
      <LocationField
        required
        control={form.control}
        icon="tabler:map-pin"
        label="location"
        name="location"
      />
      <DateField
        required
        control={form.control}
        icon="tabler:calendar"
        label="acquiredDate"
        name="acquired_date"
      />
    </FormModal>
  )
}

export default ModifyPostcardModal
