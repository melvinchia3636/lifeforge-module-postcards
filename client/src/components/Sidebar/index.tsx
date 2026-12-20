import { useModuleTranslation } from '@lifeforge/localization'
import {
  SidebarDivider,
  SidebarItem,
  SidebarTitle,
  SidebarWrapper
} from '@lifeforge/ui'

import {
  ACQUISITION_METHODS,
  ACQUISITION_METHOD_ICONS,
  POSTCARD_MATERIALS,
  POSTCARD_MATERIAL_ICONS,
  POSTCARD_SIZES
} from '@/constants'
import { usePostcardFilter } from '@/hooks/usePostcardFilter'
import type { PostcardCounts } from '@/types'

function Sidebar({ counts }: { counts?: PostcardCounts }) {
  const { t } = useModuleTranslation()
  const { filter, updateFilter, clearFilters } = usePostcardFilter()

  return (
    <SidebarWrapper>
      <SidebarItem
        active={
          !filter.size && !filter.material && !filter.acquisition_method
        }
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
          icon={POSTCARD_MATERIAL_ICONS[material]}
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
      <SidebarDivider />
      <SidebarTitle label={t('sidebar.acquisitionMethod')} namespace={false} />
      {ACQUISITION_METHODS.map(method => (
        <SidebarItem
          key={method}
          active={filter.acquisition_method === method}
          icon={ACQUISITION_METHOD_ICONS[method]}
          label={t(`acquisitionMethods.${method}`)}
          namespace={false}
          number={counts?.acquisition_methods[method] ?? 0}
          onCancelButtonClick={() => updateFilter('acquisition_method', null)}
          onClick={() =>
            updateFilter(
              'acquisition_method',
              filter.acquisition_method === method ? null : method
            )
          }
        />
      ))}
    </SidebarWrapper>
  )
}

export default Sidebar
