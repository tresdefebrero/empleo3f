import { desc, sql } from "drizzle-orm";
import { check, index, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { jobs } from "../offers/offer";

export const proposals = sqliteTable(
  "proposals",
  {
    id: text().primaryKey(),
    kind: text({ enum: ["empleo", "habilidad", "primer-empleo"] }).notNull(),
    title: text().notNull(),
    payload: text().notNull(),
    status: text({ enum: ["pending", "approved", "rejected"] })
      .notNull()
      .default("pending"),
    review_note: text().notNull().default(""),
    reviewed_at: text(),
    offer_id: text().references(() => jobs.id, { onDelete: "set null" }),
    created_at: text()
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    check("proposals_kind_check", sql`${table.kind} IN ('empleo','habilidad','primer-empleo')`),
    check(
      "proposals_status_check",
      sql`${table.status} IN ('pending','approved','rejected')`,
    ),
    index("proposals_queue").on(table.status, desc(table.created_at)),
  ],
);
