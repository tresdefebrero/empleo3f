import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const subscribers = sqliteTable("subscribers", {
  id: integer().primaryKey({ autoIncrement: true }),
  email: text().notNull().unique(),
  verified: integer().notNull().default(0),
  confirmation: text(),
  requested_at: integer().notNull(),
  unsubscribe: text().notNull(),
  after_publication: integer().notNull().default(0),
});
