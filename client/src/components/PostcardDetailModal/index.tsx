import dayjs from 'dayjs'
import { useState } from 'react'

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
  ZoomableImage
} from '@lifeforge/ui'

import { MODULE_NAMESPACE } from '@/constants'
import { usePostcardActions } from '@/hooks/usePostcardActions'
import { forgeAPI } from '@/manifest'
import type { Postcard } from '@/types'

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
  const [side, setSide] = useState<'front' | 'back'>('front')

  const { handleEdit, handleDelete } = usePostcardActions(postcard, {
    onEdit: onClose,
    onDeleted: onClose
  })

  const imageKey =
    side === 'front' ? postcard.front_image : postcard.back_image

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
    }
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
      <Box
        bg={{ base: 'bg-200', dark: 'bg-800' }}
        overflow="hidden"
        r="lg"
        width="100%"
      >
        <ZoomableImage
          alt={t(
            side === 'front' ? 'details.frontAlt' : 'details.backAlt',
            { location: postcard.location.name }
          )}
          aspectRatio="3 / 2"
          fit="contain"
          src={forgeAPI.getMedia({ key: imageKey })}
          width="100%"
        />
      </Box>
      <Flex align="center" gap="sm" justify="center" mt="md">
        <Button
          icon="tabler:photo"
          namespace={false}
          variant={side === 'front' ? 'primary' : 'secondary'}
          onClick={() => setSide('front')}
        >
          {t('sides.front')}
        </Button>
        <Button
          icon="tabler:photo"
          namespace={false}
          variant={side === 'back' ? 'primary' : 'secondary'}
          onClick={() => setSide('back')}
        >
          {t('sides.back')}
        </Button>
      </Flex>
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
