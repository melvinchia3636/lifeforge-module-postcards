import dayjs from 'dayjs'

import { useModuleTranslation } from '@lifeforge/localization'
import {
  Box,
  Flex,
  Grid,
  MetadataRow,
  MetadataSection,
  ModalHeader,
  SectionHeader,
  Text,
  ZoomableImage
} from '@lifeforge/ui'

import {
  ACQUISITION_METHOD_ICONS,
  MODULE_NAMESPACE,
  POSTCARD_MATERIAL_ICONS
} from '@/constants'
import { forgeAPI } from '@/manifest'
import type { Postcard } from '@/types'
import { formatPostcardPriceSegments } from '@/utils/currency'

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

  const aspectRatio =
    postcard.aspect_ratio && postcard.aspect_ratio > 0
      ? String(postcard.aspect_ratio)
      : '3 / 2'

  const sides = [
    {
      id: 'front',
      image: postcard.front_image,
      alt: postcard.is_location
        ? t('details.frontAlt', { location: subjectName })
        : t('details.frontTopicAlt', { topic: subjectName })
    },
    {
      id: 'back',
      image: postcard.back_image,
      alt: postcard.is_location
        ? t('details.backAlt', { location: subjectName })
        : t('details.backTopicAlt', { topic: subjectName })
    }
  ]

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
    <Box minWidth={{ base: '0', md: '56em' }} width="100%">
      <ModalHeader
        icon="tabler:photo"
        namespace={MODULE_NAMESPACE}
        title="postcard.view"
        onClose={onClose}
      />
      <Grid
        gap="md"
        mt="lg"
        templateCols={{ base: '1fr', md: 'repeat(2, minmax(0, 1fr))' }}
        width="100%"
      >
        {sides.map(side => (
          <Box key={side.id}>
            <SectionHeader mb="sm" title={t(`sides.${side.id}`)} />
            <ZoomableImage
              shadow
              aspectRatio={aspectRatio}
              bg={{ base: 'bg-200', dark: 'bg-800' }}
              maxHeight="32em"
              r="lg"
              width="100%"
              imageProps={{
                alt: side.alt,
                fit: 'contain',
                src: forgeAPI.getMedia({ key: side.image })
              }}
            />
          </Box>
        ))}
      </Grid>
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
