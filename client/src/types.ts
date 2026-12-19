import type { InferOutput } from '@lifeforge/api'

import { forgeAPI } from '@/manifest'

export type Postcard = InferOutput<typeof forgeAPI.entries.list>[number]
