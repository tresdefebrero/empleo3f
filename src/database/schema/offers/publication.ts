import { desc, sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const jobPublications = sqliteTable(
  "job_publications",
  {
    id: integer().primaryKey(),
    job_id: text(),
    title: text(),
    created_at: text().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    index("job_publications_latest").on(table.job_id, desc(table.id)),
    index("digest_publication_cutoff").on(table.created_at, table.id),
  ],
);
