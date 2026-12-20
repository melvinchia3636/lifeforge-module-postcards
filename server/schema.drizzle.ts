import { type RelationsBuilder } from 'drizzle-orm'
import {
  boolean,
  date,
  doublePrecision,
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

export const postcardAcquisitionMethodEnum = pgEnum(
  'postcards_acquisition_method',
  ['bought', 'free', 'gifted']
)

export const postcards = pgTable('entries', {
  id: uuid('id').defaultRandom().primaryKey(),
  front_image: varchar('front_image', { length: 512 }).notNull(),
  back_image: varchar('back_image', { length: 512 }).notNull(),
  aspect_ratio: doublePrecision('aspect_ratio'),
  size: postcardSizeEnum('size').notNull(),
  material: postcardMaterialEnum('material').notNull(),
  is_location: boolean('is_location').default(true).notNull(),
  location: jsonb('location').$type<PostcardLocation | null>(),
  topic: varchar('topic', { length: 512 }),
  acquisition_location: jsonb('acquisition_location').$type<PostcardLocation | null>(),
  acquisition_method: postcardAcquisitionMethodEnum('acquisition_method'),
  acquired_date: date('acquired_date').notNull(),
  price: doublePrecision('price'),
  currency: varchar('currency', { length: 3 }),
  created: timestamp('created', { mode: 'date' }).defaultNow().notNull(),
  updated: timestamp('updated', { mode: 'date' }).defaultNow().notNull()
})

export const postcardSettings = pgTable('settings', {
  id: uuid('id').defaultRandom().primaryKey(),
  ingest_token_hash: varchar('ingest_token_hash', { length: 64 })
    .notNull()
    .default(''),
  ingest_token_last4: varchar('ingest_token_last4', { length: 8 })
    .notNull()
    .default(''),
  ingest_token_created: timestamp('ingest_token_created', { mode: 'date' }),
  created: timestamp('created', { mode: 'date' }).defaultNow().notNull(),
  updated: timestamp('updated', { mode: 'date' }).defaultNow().notNull()
})

export const tables = { entries: postcards, settings: postcardSettings }

export const relations = (_r: RelationsBuilder<typeof tables>) => ({})
