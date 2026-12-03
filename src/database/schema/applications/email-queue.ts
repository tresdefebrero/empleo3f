import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { applications } from "./application";

export const applicationEmailQueue = sqliteTable(
  "application_email_queue",
  {
    id: text().primaryKey(),
    application_id: text()
      .notNull()
      .references(() => applications.id),
    recipient: text().notNull(),
    available: integer().notNull().default(0),
    attempts: integer().notNull().default(0),
    lease: text(),
    sent_at: text(),
  },
  (table) => [
    index("application_email_pending")
      .on(table.available)
      .where(sql`${table.sent_at} IS NULL`),
  ],
);
