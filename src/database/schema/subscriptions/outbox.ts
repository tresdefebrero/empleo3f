import { integer, sqliteTable, text, unique } from "drizzle-orm/sqlite-core";
import { subscribers } from "./subscriber";

export const mailOutbox = sqliteTable(
  "mail_outbox",
  {
    id: integer().primaryKey({ autoIncrement: true }),
    subscriber: integer().references(() => subscribers.id, {
      onDelete: "cascade",
    }),
    kind: text().notNull(),
    event: integer().notNull(),
    secret: text(),
    available: integer().notNull().default(0),
    attempts: integer().notNull().default(0),
    lease: text(),
    sent: integer().notNull().default(0),
  },
  (table) => [unique().on(table.subscriber, table.kind, table.event)],
);
