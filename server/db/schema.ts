import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
export const bookings=sqliteTable('bookings',{
 id:text('id').primaryKey(), created:integer('created').notNull(),
 client:text('client').notNull(),phone:text('phone').notNull(), choice:text('choice').notNull(),
 channel:text('channel').notNull(),handle:text('handle').notNull()
})
