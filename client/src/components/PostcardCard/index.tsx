import dayjs from 'dayjs'

import { useModuleTranslation } from '@lifeforge/localization'
import {
  Box,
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

function PostcardCard({ postcard }: { postcard: Postcard }) {
  const { t } = useModuleTranslation()
  const { open } = useModalStore()
  const { handleEdit, handleDelete } = usePostcardActions(postcard)

  const handleOpenDetail = () => {
    open(PostcardDetailModal, { postcard })
  }

  return (
    <Card
      isInteractive
      as="li"
      gap="none"
      overflow="hidden"
      p="none"
      r="lg"
      onClick={handleOpenDetail}
    >
      <Image
        alt={t('details.frontAlt', { location: postcard.location.name })}
        aspectRatio="3 / 2"
        bg={{ base: 'bg-200', dark: 'bg-800' }}
        fit="cover"
        src={forgeAPI.getMedia({
          key: postcard.front_image,
          thumb: POSTCARD_IMAGE_THUMB
        })}
        width="100%"
      />
      <Flex direction="column" flex="1" gap="sm" p="md" width="100%">
        <Flex align="start" gap="sm" justify="between" width="100%">
          <Flex gap="xs" wrap="wrap">
            <TagChip
              as="span"
              icon="tabler:ruler-measure"
              label={t(`sizes.${postcard.size}`)}
              size="sm"
            />
            <TagChip
              as="span"
              icon="tabler:palette"
              label={t(`materials.${postcard.material}`)}
              size="sm"
            />
          </Flex>
          <Box flexShrink="0" onClick={event => event.stopPropagation()}>
            <ContextMenu componentProps={{ button: { p: 'sm' } }}>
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
          </Box>
        </Flex>
        <Flex align="center" gap="xs" minWidth="0">
          <Icon color="muted" icon="tabler:map-pin" />
          <Text truncate size="sm" weight="medium">
            {postcard.location.name}
          </Text>
        </Flex>
        <Flex align="center" gap="xs">
          <Icon color="muted" icon="tabler:calendar" />
          <Text color="muted" size="sm">
            {dayjs(postcard.acquired_date).format('D MMMM YYYY')}
          </Text>
        </Flex>
      </Flex>
    </Card>
  )
}

export default PostcardCard
