import type { DatabaseSync } from "node:sqlite";
import { drainProposalMail } from "../lib/proposals";
import { appBase, drain, mailDelivery } from "./subscriptions";

export async function deliverQueuedMail(database: DatabaseSync) {
  const deliver = mailDelivery(database);
  const alerts = await drain(database, deliver);
  const proposals = await drainProposalMail(
    database,
    deliver,
    appBase(),
    Date.now(),
    50,
  );
  return {
    sent: alerts.sent + proposals.sent,
    failed: alerts.failed + proposals.failed,
  };
}
