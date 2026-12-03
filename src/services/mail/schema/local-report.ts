import { sqliteTable, text } from "drizzle-orm/sqlite-core";
import { bytes } from "@/services/database/bytes";

export const localMailReports = sqliteTable("local_mail_reports", {
  id: text().primaryKey(),
  html: text().notNull(),
  pdf: bytes().notNull(),
});
