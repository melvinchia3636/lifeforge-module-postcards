import { createViewMode } from '@lifeforge/ui'

export const PostcardViewMode = createViewMode({
  modes: [
    { icon: 'uil:apps', value: 'grid' },
    { icon: 'tabler:photo', value: 'gallery' }
  ],
  selectorProps: { display: { base: 'none', md: 'flex' } }
})
