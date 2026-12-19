import { useModuleTranslation } from '@lifeforge/localization'
import {
  Button,
  Flex,
  Text,
  useModuleSidebarState
} from '@lifeforge/ui'

function InnerHeader({
  isFiltered,
  totalItemsCount
}: {
  isFiltered: boolean
  totalItemsCount: number
}) {
  const { t } = useModuleTranslation()
  const { setIsSidebarOpen } = useModuleSidebarState()

  return (
    <Flex align="center" justify="between" minWidth="0" width="100%">
      <Flex align="baseline" minWidth="0">
        <Text as="h1" weight="semibold">
          <Text
            truncate
            size={{ base: '2xl', xl: '3xl' }}
          >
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
  )
}

export default InnerHeader
