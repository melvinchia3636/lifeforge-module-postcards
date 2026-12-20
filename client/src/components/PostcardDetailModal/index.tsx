import dayjs from 'dayjs'

import { useModuleTranslation } from '@lifeforge/localization'
import {
  Box,
  Flex,
  MetadataRow,
  MetadataSection,
  ModalHeader,
  Text,
  ZoomableImage,
  createTabbedView
} from '@lifeforge/ui'

import {
  ACQUISITION_METHOD_ICONS,
  MODULE_NAMESPACE,
  POSTCARD_MATERIAL_ICONS
} from '@/constants'
import { forgeAPI } from '@/manifest'
import type { Postcard } from '@/types'
import { formatPostcardPriceSegments } from '@/utils/currency'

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

  const priceSegments = formatPostcardPriceSegments(
    postcard.price,
    postcard.currency
  )

  const subjectName = postcard.is_location
    ? (postcard.location?.name ?? '')
    : (postcard.topic ?? '')

  const locationSubvalue =
    postcard.location?.formattedAddress &&
    postcard.location.formattedAddress !== postcard.location.name
      ? postcard.location.formattedAddress
      : undefined

  const acquisitionLocationSubvalue =
    postcard.acquisition_location?.formattedAddress &&
    postcard.acquisition_location.formattedAddress !==
      postcard.acquisition_location.name
      ? postcard.acquisition_location.formattedAddress
      : undefined

  const rows = [
    {
      icon: 'tabler:ruler-measure',
      label: 'size',
      children: (
        <Text align={{ sm: 'right' }}>{t(`sizes.${postcard.size}`)}</Text>
      )
    },
    {
      icon: POSTCARD_MATERIAL_ICONS[postcard.material],
      label: 'material',
      children: (
        <Text align={{ sm: 'right' }}>
          {t(`materials.${postcard.material}`)}
        </Text>
      )
    },
    postcard.is_location
      ? postcard.location && {
          icon: 'tabler:map-pin',
          label: 'location',
          children: (
            <Flex align={{ sm: 'end' }} direction="column" gap="xs">
              <Text align={{ sm: 'right' }}>{postcard.location.name}</Text>
              {locationSubvalue && (
                <Text align={{ sm: 'right' }} color="muted" size="sm">
                  {locationSubvalue}
                </Text>
              )}
            </Flex>
          )
        }
      : {
          icon: 'tabler:tag',
          label: 'topic',
          children: <Text align={{ sm: 'right' }}>{postcard.topic}</Text>
        },
    {
      icon: 'tabler:calendar',
      label: 'acquiredDate',
      children: (
        <Text align={{ sm: 'right' }}>
          {dayjs(postcard.acquired_date).format('D MMMM YYYY')}
        </Text>
      )
    },
    postcard.acquisition_location && {
      icon: 'tabler:shopping-bag',
      label: 'acquisitionLocation',
      children: (
        <Flex align={{ sm: 'end' }} direction="column" gap="xs">
          <Text align={{ sm: 'right' }}>
            {postcard.acquisition_location.name}
          </Text>
          {acquisitionLocationSubvalue && (
            <Text align={{ sm: 'right' }} color="muted" size="sm">
              {acquisitionLocationSubvalue}
            </Text>
          )}
        </Flex>
      )
    },
    postcard.acquisition_method && {
      icon: ACQUISITION_METHOD_ICONS[postcard.acquisition_method],
      label: 'acquisitionMethod',
      children: (
        <Text align={{ sm: 'right' }}>
          {t(`acquisitionMethods.${postcard.acquisition_method}`)}
        </Text>
      )
    },
    postcard.acquisition_method === 'bought' &&
      priceSegments && {
        icon: 'tabler:currency-dollar',
        label: 'price',
        children: (
          <Text align={{ sm: 'right' }}>
            {priceSegments.map(({ muted, value }, index) => (
              <Text key={index} as="span" color={muted ? 'muted' : undefined}>
                {value}
              </Text>
            ))}
          </Text>
        )
      }
  ]

  return (
    <Box minWidth={{ base: '0', md: '42em' }} width="100%">
      <ModalHeader
        icon="tabler:photo"
        namespace={MODULE_NAMESPACE}
        title="postcard.view"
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
              alt={
                postcard.is_location
                  ? t('details.frontAlt', { location: subjectName })
                  : t('details.frontTopicAlt', { topic: subjectName })
              }
              aspectRatio="3 / 2"
              fit="contain"
              src={forgeAPI.getMedia({ key: postcard.front_image })}
              width="100%"
            />
          </PostcardSideTabbedView.When>
          <PostcardSideTabbedView.When tabId="back">
            <ZoomableImage
              alt={
                postcard.is_location
                  ? t('details.backAlt', { location: subjectName })
                  : t('details.backTopicAlt', { topic: subjectName })
              }
              aspectRatio="3 / 2"
              fit="contain"
              src={forgeAPI.getMedia({ key: postcard.back_image })}
              width="100%"
            />
          </PostcardSideTabbedView.When>
        </Box>
      </PostcardSideTabbedView.Root>
      <Box mt="lg" width="100%">
        <MetadataSection title={t('details.sections.details')}>
          {rows.map(
            (row, index) =>
              row && (
                <MetadataRow
                  key={index}
                  icon={row.icon}
                  label={t(`details.${row.label}`)}
                >
                  {row.children}
                </MetadataRow>
              )
          )}
        </MetadataSection>
      </Box>
    </Box>
  )
}

export default PostcardDetailModal
