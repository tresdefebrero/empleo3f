import { desc, sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const adminAudit = sqliteTable(
  "admin_audit",
  {
    id: integer().primaryKey(),
    group_id: text().notNull(),
    occurred_at: text()
      .notNull()
      .default(sql`(strftime('%Y-%m-%d %H:%M:%f','now'))`),
    actor: text().notNull(),
    action: text().notNull(),
    entity_type: text().notNull(),
    entity_id: text().notNull(),
    before_json: text(),
    after_json: text(),
  },
  (table) => [
    index("audit_by_event").on(desc(table.occurred_at), desc(table.id)),
    index("audit_by_group").on(table.group_id, table.id),
    index("audit_by_entity").on(table.entity_type, table.entity_id, table.id),
  ],
);
