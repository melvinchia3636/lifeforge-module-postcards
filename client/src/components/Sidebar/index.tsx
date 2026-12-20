import { useModuleTranslation } from '@lifeforge/localization'
import {
  SidebarDivider,
  SidebarItem,
  SidebarTitle,
  SidebarWrapper
} from '@lifeforge/ui'

import { POSTCARD_MATERIALS, POSTCARD_SIZES } from '@/constants'
import { usePostcardFilter } from '@/hooks/usePostcardFilter'
import type { PostcardCounts } from '@/types'

function Sidebar({ counts }: { counts?: PostcardCounts }) {
  const { t } = useModuleTranslation()
  const { filter, updateFilter, clearFilters } = usePostcardFilter()

  return (
    <SidebarWrapper>
      <SidebarItem
        active={!filter.size && !filter.material}
        icon="tabler:mail"
        label={t('sidebar.all')}
        namespace={false}
        number={counts?.total ?? 0}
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
          number={counts?.sizes[size] ?? 0}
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
          number={counts?.materials[material] ?? 0}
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
