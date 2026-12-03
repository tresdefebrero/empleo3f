import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const assistantQueryTimes = sqliteTable(
  "assistant_query_times",
  {
    visitor_id: text().notNull(),
    asked_at: integer().notNull(),
  },
  (table) => [
    index("assistant_query_window").on(table.visitor_id, table.asked_at),
    index("assistant_query_expiry").on(table.asked_at),
  ],
);
