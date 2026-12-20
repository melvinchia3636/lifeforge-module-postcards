import type { InferOutput } from '@lifeforge/api'

import { forgeAPI } from '@/manifest'

export type PostcardList = InferOutput<typeof forgeAPI.entries.list>

export type Postcard = PostcardList['items'][number]

export type PostcardCounts = PostcardList['counts']
