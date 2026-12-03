import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { subscribers } from "./subscriber";

export const subscriberPreferences = sqliteTable("subscriber_preferences", {
  subscriber: integer()
    .primaryKey()
    .references(() => subscribers.id, { onDelete: "cascade" }),
  active: text().notNull().default("[]"),
  pending: text().notNull().default("[]"),
});
