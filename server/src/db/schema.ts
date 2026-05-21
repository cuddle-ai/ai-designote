import { sqliteTable, integer, text, uniqueIndex, index } from 'drizzle-orm/sqlite-core'

export const weeks = sqliteTable('weeks', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  year: integer('year').notNull(),
  weekNumber: integer('week_number').notNull(),
  note: text('note'),
  noteHeight: integer('note_height').default(120).notNull(),
}, (t) => ({
  unq: uniqueIndex('weeks_year_week_unique').on(t.year, t.weekNumber),
}))

export const images = sqliteTable('images', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  weekId: integer('week_id').references(() => weeks.id).notNull(),
  dayOfWeek: integer('day_of_week').notNull(),
  filePath: text('file_path').notNull(),
  position: integer('position').default(0).notNull(),
  createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
}, (t) => ({
  weekIdx: index('images_week_id_idx').on(t.weekId),
}))

export const terms = sqliteTable('terms', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  imageId: integer('image_id').references(() => images.id, { onDelete: 'cascade' }).notNull(),
  label: text('label').notNull(),
  description: text('description'),
  position: integer('position').default(0).notNull(),
}, (t) => ({
  imageIdx: index('terms_image_id_idx').on(t.imageId),
}))
