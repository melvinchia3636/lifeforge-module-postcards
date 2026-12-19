import { parseAsStringEnum, useQueryStates } from 'nuqs'

import { POSTCARD_MATERIALS, POSTCARD_SIZES } from '@/constants'

export function usePostcardFilter() {
  const [filter, setFilter] = useQueryStates({
    size: parseAsStringEnum([...POSTCARD_SIZES]),
    material: parseAsStringEnum([...POSTCARD_MATERIALS])
  })

  const updateFilter = (
    key: keyof typeof filter,
    value: string | null
  ) => {
    setFilter(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const clearFilters = () => {
    setFilter({ size: null, material: null })
  }

  return { filter, updateFilter, clearFilters }
}
