import { index, integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const apiRateLimits = sqliteTable(
  "api_rate_limits",
  {
    key: text().notNull(),
    expires: integer().notNull(),
    count: integer().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.key, table.expires] }),
    index("api_rate_limit_expiry").on(table.expires),
  ],
);
