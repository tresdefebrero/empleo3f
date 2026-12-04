import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const authCodeDeliveries = sqliteTable("auth_code_deliveries", {
  email: text().primaryKey(),
  available: integer().notNull(),
  expires: integer().notNull(),
  lease: text(),
});
