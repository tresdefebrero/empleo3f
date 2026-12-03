import { sqliteTable, text } from "drizzle-orm/sqlite-core";

export const localMail = sqliteTable("local_mail", {
  id: text().primaryKey(),
  recipient: text(),
  subject: text(),
  body: text(),
});
