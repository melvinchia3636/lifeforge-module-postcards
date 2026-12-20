import { useModuleTranslation } from '@lifeforge/localization'
import {
  Box,
  Button,
  ContextMenu,
  Flex,
  SearchInput,
  TagsFilter,
  Text,
  useModuleSidebarState
} from '@lifeforge/ui'

import {
  ACQUISITION_METHODS,
  ACQUISITION_METHOD_ICONS,
  POSTCARD_MATERIALS,
  POSTCARD_MATERIAL_ICONS,
  POSTCARD_SIZES
} from '@/constants'
import { usePostcardFilter } from '@/hooks/usePostcardFilter'
import { PostcardViewMode } from '@/views'

function InnerHeader({ totalItemsCount }: { totalItemsCount: number }) {
  const { t } = useModuleTranslation()
  const { setIsSidebarOpen } = useModuleSidebarState()
  const { filter, updateFilter, setSearchQuery } = usePostcardFilter()

  const isFiltered = Boolean(
    filter.size ||
      filter.material ||
      filter.acquisition_method ||
      filter.q.trim()
  )

  return (
    <>
      <Flex align="center" justify="between" minWidth="0" width="100%">
        <Flex align="baseline" minWidth="0">
          <Text as="h1" weight="semibold">
            <Text truncate size={{ base: '2xl', xl: '3xl' }}>
              {t(isFiltered ? 'headers.filtered' : 'headers.all')}
            </Text>{' '}
            <Text color="muted" ml="sm" mr="xl">
              ({totalItemsCount})
            </Text>
          </Text>
        </Flex>
        <Button
          aria-label={t('sidebar.open')}
          display={{ base: 'flex', xl: 'none' }}
          icon="tabler:menu"
          variant="plain"
          onClick={() => {
            setIsSidebarOpen(true)
          }}
        />
      </Flex>
      <TagsFilter
        availableFilters={{
          size: {
            data: POSTCARD_SIZES.map(size => ({
              id: size,
              icon: 'tabler:ruler-measure',
              label: t(`sizes.${size}`)
            }))
          },
          material: {
            data: POSTCARD_MATERIALS.map(material => ({
              id: material,
              icon: POSTCARD_MATERIAL_ICONS[material],
              label: t(`materials.${material}`)
            }))
          },
          acquisition_method: {
            data: ACQUISITION_METHODS.map(method => ({
              id: method,
              icon: ACQUISITION_METHOD_ICONS[method],
              label: t(`acquisitionMethods.${method}`)
            }))
          }
        }}
        mt="md"
        values={{
          size: filter.size,
          material: filter.material,
          acquisition_method: filter.acquisition_method
        }}
        onChange={{
          size: value => updateFilter('size', value),
          material: value => updateFilter('material', value),
          acquisition_method: value =>
            updateFilter('acquisition_method', value)
        }}
      />
      <Flex align="center" gap="sm" mt="md" width="100%">
        <Box flex="1" minWidth="0">
          <SearchInput
            debounceMs={300}
            searchTarget="postcard"
            value={filter.q}
            onChange={setSearchQuery}
          />
        </Box>
        <PostcardViewMode.Selector />
        <Box display={{ base: 'block', md: 'none' }}>
          <ContextMenu>
            <PostcardViewMode.ContextMenuSelector />
          </ContextMenu>
        </Box>
      </Flex>
    </>
  )
}

export default InnerHeader
