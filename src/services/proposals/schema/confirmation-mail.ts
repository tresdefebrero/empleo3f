import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { proposalSubmissionQueue } from "./submission";

export const proposalConfirmationMail = sqliteTable(
  "proposal_confirmation_mail",
  {
    digest: text().primaryKey(),
    proposal_id: text()
      .notNull()
      .references(() => proposalSubmissionQueue.id),
    issued: integer().notNull(),
    expires: integer().notNull(),
    secret: text(),
    consumed_at: integer(),
    available: integer().notNull().default(0),
    attempts: integer().notNull().default(0),
    lease: text(),
  },
  (table) => [
    index("proposal_mail_expiry").on(table.proposal_id, table.expires),
    index("proposal_mail_ready")
      .on(table.available)
      .where(sql`${table.secret} IS NOT NULL`),
  ],
);
