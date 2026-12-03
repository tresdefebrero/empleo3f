import { sqliteTable, text } from "drizzle-orm/sqlite-core";
import type { Database } from "@/types/database/connection";

// This table belongs to the current connection and has no persistent migration.
export const auditContext = sqliteTable("audit_context", {
  group_id: text().primaryKey(),
  actor: text(),
  action: text(),
});

export function createAuditContext(database: Database) {
  database.$client.exec(
    "CREATE TEMP TABLE IF NOT EXISTS audit_context(group_id TEXT PRIMARY KEY,actor TEXT,action TEXT)",
  );
}
