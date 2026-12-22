import { RowsPhotoAlbum } from 'react-photo-album'
import 'react-photo-album/rows.css'

import { useModuleTranslation } from '@lifeforge/localization'
import { Box, Image, useModalStore } from '@lifeforge/ui'

import PostcardDetailModal from '@/components/PostcardDetailModal'
import { POSTCARD_IMAGE_THUMB } from '@/constants'
import { forgeAPI } from '@/manifest'
import type { Postcard } from '@/types'

const PHOTO_SPACING = 12
const PHOTO_TARGET_ROW_HEIGHT = 240
const FALLBACK_ASPECT_RATIO = 3 / 2
const ASPECT_RATIO_SCALE = 1000

function PostcardGallery({ postcards }: { postcards: Postcard[] }) {
  const { t } = useModuleTranslation()
  const { open } = useModalStore()

  return (
    <Box width="100%">
      <RowsPhotoAlbum
        photos={postcards.map(postcard => {
          const subjectName = postcard.is_location
            ? (postcard.location?.name ?? '')
            : (postcard.topic ?? '')

          const aspectRatio =
            postcard.aspect_ratio && postcard.aspect_ratio > 0
              ? postcard.aspect_ratio
              : FALLBACK_ASPECT_RATIO

          return {
            src: forgeAPI.getMedia({
              key: postcard.front_image,
              thumb: POSTCARD_IMAGE_THUMB
            }),
            width: Math.round(aspectRatio * ASPECT_RATIO_SCALE),
            height: ASPECT_RATIO_SCALE,
            key: postcard.id,
            alt: postcard.is_location
              ? t('details.frontAlt', { location: subjectName })
              : t('details.frontTopicAlt', { topic: subjectName }),
            postcard
          }
        })}
        render={{
          image: ({ alt, className, src, style, ...props }) => (
            <Image
              {...props}
              alt={alt ?? ''}
              bg={{ base: 'bg-200', dark: 'bg-800' }}
              className={className}
              fallbackIcon="tabler:photo"
              fit="contain"
              height="100%"
              r="md"
              src={src}
              style={{ ...style, isolation: 'isolate' }}
              width="100%"
            />
          )
        }}
        spacing={PHOTO_SPACING}
        targetRowHeight={PHOTO_TARGET_ROW_HEIGHT}
        onClick={({ photo }) => {
          open(PostcardDetailModal, {
            postcard: photo.postcard
          })
        }}
      />
    </Box>
  )
}

export default PostcardGallery
