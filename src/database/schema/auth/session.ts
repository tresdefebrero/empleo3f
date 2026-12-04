import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { authUsers } from "./user";
import { date } from "../../timestamp";

export const authSessions = sqliteTable(
  "auth_sessions",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    token: text("token").notNull().unique(),
    expiresAt: date("expires_at").notNull(),
    createdAt: date("created_at").notNull(),
    updatedAt: date("updated_at").notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    viewerOnly: integer("viewer_only", { mode: "boolean" }).notNull().default(false),
    impersonatedBy: text("impersonated_by"),
    clientLocation: text("client_location"),
    lastSeen: date("last_seen"),
  },
  (table) => [
    index("auth_sessions_user").on(table.userId, table.expiresAt),
  ],
);
