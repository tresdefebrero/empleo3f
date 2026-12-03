import { sql } from "drizzle-orm";
import { check, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const newsletterSchedule = sqliteTable(
  "newsletter_schedule",
  {
    id: integer().primaryKey(),
    frequency: text({ enum: ["daily", "weekly"] }).notNull(),
    last_slot: integer().notNull(),
  },
  (table) => [
    check("newsletter_schedule_id_check", sql`${table.id}=1`),
    check(
      "newsletter_schedule_frequency_check",
      sql`${table.frequency} IN ('daily','weekly')`,
    ),
  ],
);
