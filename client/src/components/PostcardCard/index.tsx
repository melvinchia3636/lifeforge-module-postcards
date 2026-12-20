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
  Text,
  useModalStore
} from '@lifeforge/ui'

import PostcardDetailModal from '@/components/PostcardDetailModal'
import {
  ACQUISITION_METHOD_ICONS,
  POSTCARD_IMAGE_THUMB,
  POSTCARD_MATERIAL_ICONS
} from '@/constants'
import { usePostcardActions } from '@/hooks/usePostcardActions'
import { forgeAPI } from '@/manifest'
import type { Postcard } from '@/types'
import { formatPostcardPriceSegments } from '@/utils/currency'

function PostcardCard({ postcard }: { postcard: Postcard }) {
  const { t } = useModuleTranslation()
  const { open } = useModalStore()
  const { handleEdit, handleDelete } = usePostcardActions(postcard)

  const subjectName = postcard.is_location
    ? (postcard.location?.name ?? '')
    : (postcard.topic ?? '')

  const subjectAlt = postcard.is_location
    ? t('details.frontAlt', { location: subjectName })
    : t('details.frontTopicAlt', { topic: subjectName })

  const priceSegments = formatPostcardPriceSegments(
    postcard.price,
    postcard.currency
  )

  const metadataItems = [
    {
      icon: 'tabler:ruler-measure',
      label: 'size',
      value: t(`sizes.${postcard.size}`)
    },
    {
      icon: POSTCARD_MATERIAL_ICONS[postcard.material],
      label: 'material',
      value: t(`materials.${postcard.material}`)
    },
    {
      icon: 'tabler:calendar',
      label: 'acquiredDate',
      value: dayjs(postcard.acquired_date).format('D MMMM YYYY')
    },
    postcard.acquisition_method && {
      icon: ACQUISITION_METHOD_ICONS[postcard.acquisition_method],
      label: 'acquisitionMethod',
      value: t(`acquisitionMethods.${postcard.acquisition_method}`)
    },
    postcard.acquisition_method === 'bought' &&
      priceSegments && {
        icon: 'tabler:currency-dollar',
        label: 'price',
        value: priceSegments.map(({ muted, value }, index) => (
          <Text key={index} as="span" color={muted ? 'muted' : undefined}>
            {value}
          </Text>
        ))
      }
  ].filter((item): item is Exclude<typeof item, false | null | undefined> =>
    Boolean(item)
  )

  const handleOpenDetail = () => {
    open(PostcardDetailModal, { postcard })
  }

  return (
    <Card
      isInteractive
      as="li"
      direction="column"
      gap="md"
      onClick={handleOpenDetail}
    >
      <Image
        alt={subjectAlt}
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
      <Flex direction="column" flex="1" width="100%">
        <Text as="h1" lineClamp={2} size="xl" weight="semibold">
          {subjectName}
        </Text>
        <Flex gapX="xl" gapY="md" mt="md" wrap="wrap">
          {metadataItems.map(({ icon, label, value }) => (
            <Box key={label}>
              <Flex align="center" gap="xs" mb="xs">
                <Icon color="muted" icon={icon} />
                <Text color="muted" weight="medium">
                  {t(`details.${label}`)}
                </Text>
              </Flex>
              <Text>{value}</Text>
            </Box>
          ))}
        </Flex>
      </Flex>
      <Box position="absolute" right="1em" top="1em">
        <ContextMenu align="end">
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
    </Card>
  )
}

export default PostcardCard
