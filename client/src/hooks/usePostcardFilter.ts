import {
  parseAsInteger,
  parseAsString,
  parseAsStringEnum,
  useQueryStates
} from 'nuqs'

import {
  ACQUISITION_METHODS,
  POSTCARD_MATERIALS,
  POSTCARD_SIZES
} from '@/constants'

export function usePostcardFilter() {
  const [filter, setFilter] = useQueryStates({
    page: parseAsInteger.withDefault(1),
    q: parseAsString.withDefault(''),
    size: parseAsStringEnum([...POSTCARD_SIZES]),
    material: parseAsStringEnum([...POSTCARD_MATERIALS]),
    acquisition_method: parseAsStringEnum([...ACQUISITION_METHODS])
  })

  const updateFilter = (
    key: 'size' | 'material' | 'acquisition_method',
    value: string | null
  ) => {
    setFilter(prev => ({
      ...prev,
      [key]: value,
      page: 1
    }))
  }

  const setSearchQuery = (q: string) => {
    setFilter(prev => ({
      ...prev,
      q,
      page: 1
    }))
  }

  const setPage = (page: number) => {
    setFilter(prev => ({
      ...prev,
      page
    }))
  }

  const clearFilters = () => {
    setFilter({
      size: null,
      material: null,
      acquisition_method: null,
      page: 1
    })
  }

  return { filter, updateFilter, clearFilters, setPage, setSearchQuery }
}
