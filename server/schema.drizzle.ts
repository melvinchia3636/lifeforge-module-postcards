import { type RelationsBuilder } from 'drizzle-orm'
import {
  date,
  jsonb,
  pgEnum,
  timestamp,
  uuid,
  varchar
} from 'drizzle-orm/pg-core'

import { createModuleTable } from '@lifeforge/drizzle'

const pgTable = createModuleTable()

export type PostcardLocation = {
  name: string
  formattedAddress: string
  location: {
    latitude: number
    longitude: number
  }
}

export const postcardSizeEnum = pgEnum('postcards_size', ['5', '6', '7'])

export const postcardMaterialEnum = pgEnum('postcards_material', [
  'paper',
  'metal',
  'wood'
])

export const postcards = pgTable('entries', {
  id: uuid('id').defaultRandom().primaryKey(),
  front_image: varchar('front_image', { length: 512 }).notNull(),
  back_image: varchar('back_image', { length: 512 }).notNull(),
  size: postcardSizeEnum('size').notNull(),
  material: postcardMaterialEnum('material').notNull(),
  location: jsonb('location').$type<PostcardLocation>().notNull(),
  acquired_date: date('acquired_date').notNull(),
  created: timestamp('created', { mode: 'date' }).defaultNow().notNull(),
  updated: timestamp('updated', { mode: 'date' }).defaultNow().notNull()
})

export const tables = { entries: postcards }

export const relations = (_r: RelationsBuilder<typeof tables>) => ({})
