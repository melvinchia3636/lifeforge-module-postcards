export const MODULE_NAMESPACE = 'apps.melvinchia3636--postcards'

export const POSTCARD_SIZES = ['5', '6', '7'] as const

export const POSTCARD_MATERIALS = ['paper', 'metal', 'wood'] as const

export const POSTCARD_MATERIAL_ICONS: Record<
  (typeof POSTCARD_MATERIALS)[number],
  string
> = {
  paper: 'tabler:file-text',
  metal: 'tabler:cube',
  wood: 'tabler:wood'
}

export const ACQUISITION_METHODS = ['bought', 'free', 'gifted'] as const

export const ACQUISITION_METHOD_ICONS: Record<
  (typeof ACQUISITION_METHODS)[number],
  string
> = {
  bought: 'tabler:shopping-cart-dollar',
  free: 'tabler:coin-off',
  gifted: 'tabler:gift'
}

export const POSTCARD_IMAGE_THUMB = '400x0'

export const POSTCARD_IMAGE_MIME_TYPES = {
  image: ['jpeg', 'png', 'webp']
}
