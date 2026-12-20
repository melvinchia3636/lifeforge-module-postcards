import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { useCallback } from 'react'

import { useModuleTranslation } from '@lifeforge/localization'
import {
  Box,
  Button,
  ContentWrapperWithSidebar,
  ContextMenu,
  ContextMenuItem,
  EmptyStateScreen,
  ErrorScreen,
  FAB,
  Flex,
  Grid,
  Icon,
  LayoutWithSidebar,
  LoadingScreen,
  ModuleHeader,
  Pagination,
  Scrollbar,
  useModalStore
} from '@lifeforge/ui'

import InnerHeader from '@/components/InnerHeader'
import PostcardCard from '@/components/PostcardCard'
import PostcardGallery from '@/components/PostcardGallery'
import Sidebar from '@/components/Sidebar'
import IngestTokenModal from '@/components/modals/IngestTokenModal'
import ModifyPostcardModal from '@/components/modals/ModifyPostcardModal'
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll'
import { usePostcardFilter } from '@/hooks/usePostcardFilter'
import { forgeAPI } from '@/manifest'
import { PostcardViewMode } from '@/views'

function Postcards() {
  const { open } = useModalStore()
  const { t } = useModuleTranslation()
  const { filter, setPage } = usePostcardFilter()
  const currentMode = PostcardViewMode.useContext(state => state.currentMode)

  const filterInput = {
    query: filter.q.trim() || undefined,
    size: filter.size || undefined,
    material: filter.material || undefined,
    acquisition_method: filter.acquisition_method || undefined
  }

  const gridEndpoint = forgeAPI.entries.list.input({
    page: filter.page.toString(),
    ...filterInput
  })

  const gridQuery = useQuery({
    ...gridEndpoint.queryOptions({
      queryKey: [...gridEndpoint.key, 'grid']
    }),
    enabled: currentMode === 'grid'
  })

  const galleryEndpoint = forgeAPI.entries.list.input({
    page: '1',
    ...filterInput
  })

  const galleryQuery = useInfiniteQuery({
    queryKey: [...galleryEndpoint.key, 'gallery'],
    queryFn: ({ pageParam }) =>
      forgeAPI.entries.list
        .input({
          page: String(pageParam),
          ...filterInput
        })
        .query(),
    initialPageParam: 1,
    getNextPageParam: lastPage =>
      lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
    enabled: currentMode === 'gallery'
  })

  const galleryPostcards =
    galleryQuery.data?.pages.flatMap(page => page.items) ?? []
  const galleryCounts = galleryQuery.data?.pages[0]?.counts
  const galleryTotalItems = galleryQuery.data?.pages[0]?.totalItems ?? 0

  const counts =
    currentMode === 'gallery' ? galleryCounts : gridQuery.data?.counts
  const totalItems =
    currentMode === 'gallery'
      ? galleryTotalItems
      : (gridQuery.data?.totalItems ?? 0)

  const sentinelRef = useInfiniteScroll({
    hasNextPage: currentMode === 'gallery' && galleryQuery.hasNextPage,
    isFetchingNextPage: galleryQuery.isFetchingNextPage,
    fetchNextPage: galleryQuery.fetchNextPage
  })

  const handleCreate = useCallback(() => {
    open(ModifyPostcardModal, { type: 'create' })
  }, [open])

  return (
    <PostcardViewMode.Root>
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
        <Sidebar counts={counts} />
        <ContentWrapperWithSidebar>
          <InnerHeader totalItemsCount={totalItems} />
          <PostcardViewMode.When mode="grid">
            {gridQuery.isError ? (
              <ErrorScreen message={gridQuery.error.message} />
            ) : !gridQuery.data ? (
              <LoadingScreen />
            ) : gridQuery.data.counts.total === 0 ? (
              <EmptyStateScreen
                icon="tabler:mail-off"
                message={{ id: 'postcards' }}
              />
            ) : gridQuery.data.totalItems > 0 ? (
              <Box flex="1" minHeight="0" mt="lg" width="100%">
                <Scrollbar pb={{ base: '2xl', md: 'none' }}>
                  {gridQuery.data.totalPages > 1 && (
                    <Pagination
                      mb="md"
                      page={gridQuery.data.page}
                      totalPages={gridQuery.data.totalPages}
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
                    {gridQuery.data.items.map(postcard => (
                      <PostcardCard key={postcard.id} postcard={postcard} />
                    ))}
                  </Grid>
                  {gridQuery.data.totalPages > 1 && (
                    <Pagination
                      mb="lg"
                      mt="md"
                      page={gridQuery.data.page}
                      totalPages={gridQuery.data.totalPages}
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
            )}
          </PostcardViewMode.When>
          <PostcardViewMode.When mode="gallery">
            {galleryQuery.isError ? (
              <ErrorScreen message={galleryQuery.error.message} />
            ) : !galleryQuery.data ? (
              <LoadingScreen />
            ) : galleryCounts?.total === 0 ? (
              <EmptyStateScreen
                icon="tabler:mail-off"
                message={{ id: 'postcards' }}
              />
            ) : galleryTotalItems > 0 ? (
              <Box flex="1" minHeight="0" mt="lg" width="100%">
                <Scrollbar pb={{ base: '2xl', md: 'none' }}>
                  <PostcardGallery postcards={galleryPostcards} />
                  <Box
                    ref={sentinelRef}
                    aria-hidden
                    height="1px"
                    width="100%"
                  />
                  {galleryQuery.isFetchingNextPage && (
                    <Flex justify="center" p="md">
                      <Icon
                        color="muted"
                        icon="svg-spinners:ring-resize"
                        size="1.5em"
                      />
                    </Flex>
                  )}
                </Scrollbar>
              </Box>
            ) : (
              <EmptyStateScreen
                icon="tabler:filter-off"
                message={{ id: 'filtered' }}
              />
            )}
          </PostcardViewMode.When>
        </ContentWrapperWithSidebar>
      </LayoutWithSidebar>
      <FAB visibilityBreakpoint="md" onClick={handleCreate} />
    </PostcardViewMode.Root>
  )
}

export default Postcards
