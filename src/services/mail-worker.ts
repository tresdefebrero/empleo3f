import type { Database } from "../lib/database";
import { createApplicationPdf } from "./application-pdf";
import { drainApplicationEmails } from "./application-email";
import { drainProposalMail } from "../lib/proposals";
import { appBase, drain, mailDelivery } from "./subscriptions";

export async function deliverQueuedMail(database: Database) {
  const deliver = mailDelivery(database);
  const alerts = await drain(database, deliver);
  const proposals = await drainProposalMail(
    database,
    deliver,
    appBase(),
    Date.now(),
    50,
  );
  const reports = await drainApplicationEmails(
    database,
    deliver,
    async (id) => {
      const bytes = await createApplicationPdf(database, id);
      if (!bytes) throw new Error("Postulación no encontrada.");
      return bytes;
    },
  );
  return {
    sent: alerts.sent + proposals.sent + reports.sent,
    failed: alerts.failed + proposals.failed + reports.failed,
  };
}
