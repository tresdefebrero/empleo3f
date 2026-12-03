import { primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { applications } from "./application";
import { authSessions } from "@/database/schema/auth/session";

export const authCvReceipts = sqliteTable(
  "auth_cv_receipts",
  {
    sessionId: text("session_id").notNull()
      .references(() => authSessions.id, { onDelete: "cascade" }),
    applicationId: text("application_id").notNull()
      .references(() => applications.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.sessionId, table.applicationId] })],
);
