import {
  parseAsInteger,
  parseAsString,
  parseAsStringEnum,
  useQueryStates
} from 'nuqs'

import { POSTCARD_MATERIALS, POSTCARD_SIZES } from '@/constants'

export function usePostcardFilter() {
  const [filter, setFilter] = useQueryStates({
    page: parseAsInteger.withDefault(1),
    q: parseAsString.withDefault(''),
    size: parseAsStringEnum([...POSTCARD_SIZES]),
    material: parseAsStringEnum([...POSTCARD_MATERIALS])
  })

  const updateFilter = (key: 'size' | 'material', value: string | null) => {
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
    setFilter({ size: null, material: null, page: 1 })
  }

  return { filter, updateFilter, clearFilters, setPage, setSearchQuery }
}
