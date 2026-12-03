import { desc, sql } from "drizzle-orm";
import { index, sqliteTable, text, unique } from "drizzle-orm/sqlite-core";
import { bytes } from "@/services/database/bytes";
import { jobs } from "@/services/offers/schema/offer";

export const applications = sqliteTable(
  "applications",
  {
    id: text().primaryKey(),
    job_id: text().references(() => jobs.id, { onDelete: "set null" }),
    job_key: text().notNull(),
    job_title: text().notNull(),
    name: text().notNull(),
    email: text().notNull(),
    phone: text().notNull(),
    answers: text().notNull(),
    cv: bytes().notNull(),
    created_at: text()
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    reviewed_at: text(),
    dismissed_at: text(),
  },
  (table) => [
    unique().on(table.job_key, table.email),
    index("applications_new")
      .on(desc(table.created_at))
      .where(sql`${table.reviewed_at} IS NULL`),
    index("applications_by_job").on(table.job_id, desc(table.created_at)),
  ],
);
