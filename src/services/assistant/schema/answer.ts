import { sqliteTable, text } from "drizzle-orm/sqlite-core";

export const assistantAnswers = sqliteTable("assistant_answers", {
  key: text().primaryKey(),
  answer: text().notNull(),
});
