import { useQuery } from '@tanstack/react-query'
import { useCallback } from 'react'

import { useModuleTranslation } from '@lifeforge/localization'
import {
  Box,
  Button,
  ContentWrapperWithSidebar,
  ContextMenu,
  ContextMenuItem,
  EmptyStateScreen,
  FAB,
  Grid,
  LayoutWithSidebar,
  ModuleHeader,
  Pagination,
  Scrollbar,
  WithQuery,
  useModalStore
} from '@lifeforge/ui'

import InnerHeader from '@/components/InnerHeader'
import PostcardCard from '@/components/PostcardCard'
import Sidebar from '@/components/Sidebar'
import IngestTokenModal from '@/components/modals/IngestTokenModal'
import ModifyPostcardModal from '@/components/modals/ModifyPostcardModal'
import { usePostcardFilter } from '@/hooks/usePostcardFilter'
import { forgeAPI } from '@/manifest'

function Postcards() {
  const { open } = useModalStore()
  const { t } = useModuleTranslation()
  const { filter, setPage } = usePostcardFilter()

  const postcardsQuery = useQuery(
    forgeAPI.entries.list
      .input({
        page: filter.page.toString(),
        query: filter.q.trim() || undefined,
        size: filter.size || undefined,
        material: filter.material || undefined,
        acquisition_method: filter.acquisition_method || undefined
      })
      .queryOptions()
  )

  const handleCreate = useCallback(() => {
    open(ModifyPostcardModal, { type: 'create' })
  }, [open])

  return (
    <>
      <ModuleHeader
        trailing={
          <>
            <Button
              display={{ base: 'none', md: 'flex' }}
              icon="tabler:plus"
              namespace={false}
              onClick={handleCreate}
            >
              {t('actions.new')}
            </Button>
            <ContextMenu>
              <ContextMenuItem
                icon="tabler:key"
                label={t('actions.ingestToken')}
                namespace={false}
                onClick={() => {
                  open(IngestTokenModal, {})
                }}
              />
            </ContextMenu>
          </>
        }
      />
      <LayoutWithSidebar>
        <Sidebar counts={postcardsQuery.data?.counts} />
        <ContentWrapperWithSidebar>
          <InnerHeader
            totalItemsCount={postcardsQuery.data?.totalItems ?? 0}
          />
          <WithQuery query={postcardsQuery}>
            {data =>
              data.counts.total === 0 ? (
                <EmptyStateScreen
                  icon="tabler:mail-off"
                  message={{ id: 'postcards' }}
                />
              ) : data.totalItems > 0 ? (
                <Box flex="1" minHeight="0" mt="lg" width="100%">
                  <Scrollbar pb={{ base: '2xl', md: 'none' }}>
                    {data.totalPages > 1 && (
                      <Pagination
                        mb="md"
                        page={data.page}
                        totalPages={data.totalPages}
                        onPageChange={setPage}
                      />
                    )}
                    <Grid
                      as="ul"
                      gap="sm"
                      templateCols={{
                        base: 'repeat(auto-fill, minmax(16rem, 1fr))',
                        sm: 'repeat(auto-fill, minmax(20rem, 1fr))'
                      }}
                      width="100%"
                    >
                      {data.items.map(postcard => (
                        <PostcardCard key={postcard.id} postcard={postcard} />
                      ))}
                    </Grid>
                    {data.totalPages > 1 && (
                      <Pagination
                        mb="lg"
                        mt="md"
                        page={data.page}
                        totalPages={data.totalPages}
                        onPageChange={setPage}
                      />
                    )}
                  </Scrollbar>
                </Box>
              ) : (
                <EmptyStateScreen
                  icon="tabler:filter-off"
                  message={{ id: 'filtered' }}
                />
              )
            }
          </WithQuery>
        </ContentWrapperWithSidebar>
      </LayoutWithSidebar>
      <FAB visibilityBreakpoint="md" onClick={handleCreate} />
    </>
  )
}

export default Postcards
