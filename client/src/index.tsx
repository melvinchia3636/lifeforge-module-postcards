import { useQuery } from '@tanstack/react-query'
import { useCallback, useMemo } from 'react'

import { useModuleTranslation } from '@lifeforge/localization'
import {
  Button,
  ContentWrapperWithSidebar,
  EmptyStateScreen,
  FAB,
  Grid,
  LayoutWithSidebar,
  ModuleHeader,
  WithQuery,
  useModalStore
} from '@lifeforge/ui'

import InnerHeader from '@/components/InnerHeader'
import PostcardCard from '@/components/PostcardCard'
import Sidebar from '@/components/Sidebar'
import ModifyPostcardModal from '@/components/modals/ModifyPostcardModal'
import { usePostcardFilter } from '@/hooks/usePostcardFilter'
import { forgeAPI } from '@/manifest'

function Postcards() {
  const { open } = useModalStore()
  const { t } = useModuleTranslation()
  const { filter } = usePostcardFilter()
  const postcardsQuery = useQuery(forgeAPI.entries.list.queryOptions())

  const postcards = postcardsQuery.data ?? []
  const isFiltered = Boolean(filter.size || filter.material)

  const filteredPostcards = useMemo(
    () =>
      postcards.filter(
        postcard =>
          (!filter.size || postcard.size === filter.size) &&
          (!filter.material || postcard.material === filter.material)
      ),
    [filter.material, filter.size, postcards]
  )

  const handleCreate = useCallback(() => {
    open(ModifyPostcardModal, { type: 'create' })
  }, [open])

  return (
    <>
      <ModuleHeader
        trailing={
          <Button
            display={{ base: 'none', md: 'flex' }}
            icon="tabler:plus"
            namespace={false}
            onClick={handleCreate}
          >
            {t('actions.new')}
          </Button>
        }
      />
      <LayoutWithSidebar>
        <Sidebar postcards={postcards} />
        <ContentWrapperWithSidebar>
          <InnerHeader
            isFiltered={isFiltered}
            totalItemsCount={filteredPostcards.length}
          />
          <WithQuery query={postcardsQuery}>
            {allPostcards =>
              allPostcards.length === 0 ? (
                <EmptyStateScreen
                  icon="tabler:mail-off"
                  message={{ id: 'postcards' }}
                />
              ) : filteredPostcards.length > 0 ? (
                <Grid
                  as="ul"
                  gap="md"
                  mt="lg"
                  pb="2xl"
                  templateCols="repeat(auto-fill, minmax(18rem, 1fr))"
                  width="100%"
                >
                  {filteredPostcards.map(postcard => (
                    <PostcardCard key={postcard.id} postcard={postcard} />
                  ))}
                </Grid>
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
