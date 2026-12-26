import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'
export const records = sqliteTable('records', {
  id: text('id').primaryKey(),
  kind: text('kind').notNull(),
  data: text('data').notNull(),
  status: text('status').notNull(),
  created: integer('created').notNull(),
})
export const sailings = sqliteTable('sailings', {
  id: text('id').primaryKey(),
  capacity: integer('capacity').notNull(),
  used: integer('used').notNull().default(0),
})
