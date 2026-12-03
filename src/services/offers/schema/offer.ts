import { desc, sql } from "drizzle-orm";
import { check, index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const jobs = sqliteTable(
  "jobs",
  {
    id: text().primaryKey(),
    title: text().notNull(),
    description: text().notNull(),
    location: text().notNull(),
    source: text().notNull(),
    status: text({ enum: ["open", "closed", "unverified"] }).notNull(),
    publication: text({ enum: ["published", "draft", "archived"] })
      .notNull()
      .default("published"),
    fields: text().notNull(),
    source_url: text(),
    fields_complete: integer().notNull().default(1),
    revision: integer().notNull().default(1),
    created_at: text()
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    check(
      "jobs_status_check",
      sql`${table.status} IN ('open','closed','unverified')`,
    ),
    check(
      "jobs_publication_check",
      sql`${table.publication} IN ('published','draft','archived')`,
    ),
    index("jobs_publication").on(table.publication, desc(table.created_at)),
  ],
);
