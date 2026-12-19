import { useMemo } from 'react'

import { useModuleTranslation } from '@lifeforge/localization'
import {
  SidebarDivider,
  SidebarItem,
  SidebarTitle,
  SidebarWrapper
} from '@lifeforge/ui'

import { POSTCARD_MATERIALS, POSTCARD_SIZES } from '@/constants'
import { usePostcardFilter } from '@/hooks/usePostcardFilter'
import type { Postcard } from '@/types'

function Sidebar({ postcards }: { postcards: Postcard[] }) {
  const { t } = useModuleTranslation()
  const { filter, updateFilter, clearFilters } = usePostcardFilter()

  const sizeCounts = useMemo(
    () =>
      Object.fromEntries(
        POSTCARD_SIZES.map(size => [
          size,
          postcards.filter(postcard => postcard.size === size).length
        ])
      ) as Record<Postcard['size'], number>,
    [postcards]
  )

  const materialCounts = useMemo(
    () =>
      Object.fromEntries(
        POSTCARD_MATERIALS.map(material => [
          material,
          postcards.filter(postcard => postcard.material === material).length
        ])
      ) as Record<Postcard['material'], number>,
    [postcards]
  )

  return (
    <SidebarWrapper>
      <SidebarItem
        active={!filter.size && !filter.material}
        icon="tabler:mail"
        label={t('sidebar.all')}
        namespace={false}
        number={postcards.length}
        onClick={clearFilters}
      />
      <SidebarDivider />
      <SidebarTitle label={t('sidebar.size')} namespace={false} />
      {POSTCARD_SIZES.map(size => (
        <SidebarItem
          key={size}
          active={filter.size === size}
          icon="tabler:ruler-measure"
          label={t(`sizes.${size}`)}
          namespace={false}
          number={sizeCounts[size]}
          onCancelButtonClick={() => updateFilter('size', null)}
          onClick={() =>
            updateFilter('size', filter.size === size ? null : size)
          }
        />
      ))}
      <SidebarDivider />
      <SidebarTitle label={t('sidebar.material')} namespace={false} />
      {POSTCARD_MATERIALS.map(material => (
        <SidebarItem
          key={material}
          active={filter.material === material}
          icon="tabler:palette"
          label={t(`materials.${material}`)}
          namespace={false}
          number={materialCounts[material]}
          onCancelButtonClick={() => updateFilter('material', null)}
          onClick={() =>
            updateFilter(
              'material',
              filter.material === material ? null : material
            )
          }
        />
      ))}
    </SidebarWrapper>
  )
}

export default Sidebar
