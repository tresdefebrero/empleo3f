import { index, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { date } from "../../timestamp";

export const authVerifications = sqliteTable(
  "auth_verifications",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: date("expires_at").notNull(),
    createdAt: date("created_at").notNull(),
    updatedAt: date("updated_at").notNull(),
  },
  (table) => [
    index("auth_verifications_identifier").on(table.identifier),
  ],
);
