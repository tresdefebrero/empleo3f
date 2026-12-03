import { sql } from "drizzle-orm";
import { integer, sqliteView, text } from "drizzle-orm/sqlite-core";
import { adminAudit } from "./event";

export const adminChanges = sqliteView("admin_changes", {
  id: integer().notNull(),
  group_id: text().notNull(),
  occurred_at: text().notNull(),
  actor: text().notNull(),
  action: text().notNull(),
  entity_type: text().notNull(),
  entity_id: text().notNull(),
  before_json: text(),
  after_json: text(),
}).as(sql`SELECT * FROM ${adminAudit} WHERE ${adminAudit.before_json} IS NOT ${adminAudit.after_json}`);
