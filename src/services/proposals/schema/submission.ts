import { index, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const proposalSubmissionQueue = sqliteTable(
  "proposal_submission_queue",
  {
    id: text().primaryKey(),
    payload: text(),
    recipient_hash: text().notNull(),
  },
  (table) => [index("proposal_recipient").on(table.recipient_hash)],
);
