import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const loginFailures = sqliteTable("login_failures", {
  scope: text().primaryKey(),
  count: integer().notNull(),
  since: integer().notNull(),
});
