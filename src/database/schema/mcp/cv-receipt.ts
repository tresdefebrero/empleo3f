import { primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { applications } from "@/database/schema/applications/application";
import { mcpAdminGrants } from "./admin-grant";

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
