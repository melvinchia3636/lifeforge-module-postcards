import dayjs from 'dayjs'

import { useModuleTranslation } from '@lifeforge/localization'
import {
  Card,
  ContextMenu,
  ContextMenuItem,
  Flex,
  Icon,
  Image,
  TagChip,
  Text,
  useModalStore
} from '@lifeforge/ui'

import PostcardDetailModal from '@/components/PostcardDetailModal'
import { POSTCARD_IMAGE_THUMB } from '@/constants'
import { usePostcardActions } from '@/hooks/usePostcardActions'
import { forgeAPI } from '@/manifest'
import type { Postcard } from '@/types'
import { formatPostcardPrice } from '@/utils/currency'

function PostcardCard({ postcard }: { postcard: Postcard }) {
  const { t } = useModuleTranslation()
  const { open } = useModalStore()
  const { handleEdit, handleDelete } = usePostcardActions(postcard)

  const priceLabel = formatPostcardPrice(postcard.price, postcard.currency)

  const handleOpenDetail = () => {
    open(PostcardDetailModal, { postcard })
  }

  return (
    <Card isInteractive as="li" onClick={handleOpenDetail}>
      <Image
        alt={t('details.frontAlt', { location: postcard.location.name })}
        aspectRatio="3 / 2"
        bg={{ base: 'bg-200', dark: 'bg-800' }}
        fit="contain"
        overflow="hidden"
        r="md"
        src={forgeAPI.getMedia({
          key: postcard.front_image,
          thumb: POSTCARD_IMAGE_THUMB
        })}
        width="100%"
      />
      <Flex align="start" gap="sm" mt="md" width="100%">
        <Flex direction="column" flex="1" gap="sm" minWidth="0">
          <Flex gap="xs" wrap="wrap">
            <TagChip
              as="span"
              icon="tabler:ruler-measure"
              label={t(`sizes.${postcard.size}`)}
            />
            <TagChip
              as="span"
              icon="tabler:palette"
              label={t(`materials.${postcard.material}`)}
            />
          </Flex>
          <Flex align="center" gap="xs" minWidth="0">
            <Icon color="muted" icon="tabler:map-pin" />
            <Text truncate size="base" weight="medium">
              {postcard.location.name}
            </Text>
          </Flex>
          <Flex align="center" gap="xs">
            <Icon color="muted" icon="tabler:calendar" />
            <Text color="muted" size="base">
              {dayjs(postcard.acquired_date).format('D MMMM YYYY')}
            </Text>
          </Flex>
          {priceLabel && (
            <Flex align="center" gap="xs">
              <Icon color="muted" icon="tabler:currency-dollar" />
              <Text size="base" weight="medium">
                {priceLabel}
              </Text>
            </Flex>
          )}
        </Flex>
        <ContextMenu align="end" flexShrink="0">
          <ContextMenuItem
            icon="tabler:pencil"
            label={t('actions.edit')}
            namespace={false}
            onClick={handleEdit}
          />
          <ContextMenuItem
            dangerous
            icon="tabler:trash"
            label={t('actions.delete')}
            namespace={false}
            onClick={handleDelete}
          />
        </ContextMenu>
      </Flex>
    </Card>
  )
}

export default PostcardCard
