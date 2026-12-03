import { primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { applications, mcpTokens } from "@/lib/data/schema";

export const mcpAdminGrants = sqliteTable("mcp_admin_grants", {
  tokenId: text("token_id")
    .primaryKey()
    .references(() => mcpTokens.id, { onDelete: "cascade" }),
  // Keep the original account ID even when Better Auth removes the account.
  userId: text("user_id").notNull(),
});

export const mcpCvReceipts = sqliteTable(
  "mcp_cv_receipts",
  {
    tokenId: text("token_id")
      .notNull()
      .references(() => mcpAdminGrants.tokenId, { onDelete: "cascade" }),
    applicationId: text("application_id")
      .notNull()
      .references(() => applications.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.tokenId, table.applicationId] })],
);
