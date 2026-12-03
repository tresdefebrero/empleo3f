import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const mcpTokens = sqliteTable(
  "mcp_tokens",
  {
    id: text().primaryKey(),
    username: text().notNull(),
    label: text().notNull(),
    digest: text().notNull().unique(),
    created_at: integer().notNull(),
    expires_at: integer().notNull(),
    last_used_at: integer(),
    revoked_at: integer(),
  },
  (table) => [index("mcp_tokens_owner").on(table.username, table.created_at)],
);
