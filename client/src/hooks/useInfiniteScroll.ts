import { useEffect, useRef } from 'react'

export function useInfiniteScroll({
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage
}: {
  hasNextPage: boolean
  isFetchingNextPage: boolean
  fetchNextPage: () => Promise<unknown>
}) {
  const sentinelRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const element = sentinelRef.current

    if (!element || !hasNextPage || isFetchingNextPage) {
      return
    }

    const observer = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) {
          fetchNextPage().catch(console.error)
        }
      },
      {
        rootMargin: '240px'
      }
    )

    observer.observe(element)

    return () => {
      observer.disconnect()
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage])

  return sentinelRef
}
