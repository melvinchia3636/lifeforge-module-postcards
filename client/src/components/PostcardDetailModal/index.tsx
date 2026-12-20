import dayjs from 'dayjs'

import { useModuleTranslation } from '@lifeforge/localization'
import {
  Box,
  Button,
  Flex,
  Grid,
  Icon,
  ModalHeader,
  Stack,
  Text,
  ZoomableImage,
  createTabbedView
} from '@lifeforge/ui'

import { MODULE_NAMESPACE } from '@/constants'
import { usePostcardActions } from '@/hooks/usePostcardActions'
import { forgeAPI } from '@/manifest'
import type { Postcard } from '@/types'
import { formatPostcardPrice } from '@/utils/currency'

const PostcardSideTabbedView = createTabbedView({
  tabs: [
    { id: 'front', name: 'sides.front', icon: 'tabler:photo' },
    { id: 'back', name: 'sides.back', icon: 'tabler:photo-scan' }
  ]
})

function PostcardDetailModal({
  data: { postcard },
  onClose
}: {
  data: {
    postcard: Postcard
  }
  onClose: () => void
}) {
  const { t } = useModuleTranslation()

  const { handleEdit, handleDelete } = usePostcardActions(postcard, {
    onEdit: onClose,
    onDeleted: onClose
  })

  const priceLabel = formatPostcardPrice(postcard.price, postcard.currency)

  const metadata: {
    icon: string
    label: string
    value: string
    subvalue?: string
  }[] = [
    {
      icon: 'tabler:ruler-measure',
      label: t('details.size'),
      value: t(`sizes.${postcard.size}`)
    },
    {
      icon: 'tabler:palette',
      label: t('details.material'),
      value: t(`materials.${postcard.material}`)
    },
    {
      icon: 'tabler:map-pin',
      label: t('details.location'),
      value: postcard.location.name,
      subvalue:
        postcard.location.formattedAddress &&
        postcard.location.formattedAddress !== postcard.location.name
          ? postcard.location.formattedAddress
          : undefined
    },
    {
      icon: 'tabler:calendar',
      label: t('details.acquiredDate'),
      value: dayjs(postcard.acquired_date).format('D MMMM YYYY')
    },
    ...(priceLabel
      ? [
          {
            icon: 'tabler:currency-dollar',
            label: t('details.price'),
            value: priceLabel
          }
        ]
      : [])
  ]

  return (
    <Box minWidth={{ base: '0', md: '42em' }} width="100%">
      <ModalHeader
        icon="tabler:photo"
        namespace={MODULE_NAMESPACE}
        title="postcard.view"
        trailing={
          <Flex align="center" gap="xs">
            <Button
              aria-label={t('actions.edit')}
              icon="tabler:pencil"
              variant="plain"
              onClick={handleEdit}
            />
            <Button
              dangerous
              aria-label={t('actions.delete')}
              icon="tabler:trash"
              variant="plain"
              onClick={handleDelete}
            />
          </Flex>
        }
        onClose={onClose}
      />
      <PostcardSideTabbedView.Root>
        <PostcardSideTabbedView.Selector />
        <Box
          bg={{ base: 'bg-200', dark: 'bg-800' }}
          mt="md"
          overflow="hidden"
          r="lg"
          width="100%"
        >
          <PostcardSideTabbedView.When tabId="front">
            <ZoomableImage
              alt={t('details.frontAlt', {
                location: postcard.location.name
              })}
              aspectRatio="3 / 2"
              fit="contain"
              src={forgeAPI.getMedia({ key: postcard.front_image })}
              width="100%"
            />
          </PostcardSideTabbedView.When>
          <PostcardSideTabbedView.When tabId="back">
            <ZoomableImage
              alt={t('details.backAlt', {
                location: postcard.location.name
              })}
              aspectRatio="3 / 2"
              fit="contain"
              src={forgeAPI.getMedia({ key: postcard.back_image })}
              width="100%"
            />
          </PostcardSideTabbedView.When>
        </Box>
      </PostcardSideTabbedView.Root>
      <Grid gap="md" mt="lg" templateCols={{ base: 1, sm: 2 }} width="100%">
        {metadata.map(item => (
          <Stack key={item.label} gap="xs">
            <Flex align="center" gap="xs">
              <Icon color="muted" icon={item.icon} />
              <Text color="muted" size="sm" weight="medium">
                {item.label}
              </Text>
            </Flex>
            <Text size="lg">{item.value}</Text>
            {item.subvalue && (
              <Text color="muted" size="sm">
                {item.subvalue}
              </Text>
            )}
          </Stack>
        ))}
      </Grid>
    </Box>
  )
}

export default PostcardDetailModal
