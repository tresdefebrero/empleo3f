import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const assistantVisitors = sqliteTable(
  "assistant_visitors",
  {
    token_hash: text().primaryKey(),
    used: integer().notNull().default(0),
    expires: integer().notNull(),
  },
  (table) => [index("assistant_visitor_expiry").on(table.expires)],
);
