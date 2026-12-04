import { drainSignInCodes } from "@/services/auth/code-delivery";
import type { Database } from "@/types/database/connection";
import { createApplicationPdf } from "@/services/applications/application-pdf";
import { drainApplicationEmails } from "@/services/applications/application-email";
import { drainProposalMail } from "@/services/proposals/confirmation-outbox";
import { mailBaseUrl } from "@/services/mail/base-url";
import { mailDelivery } from "@/services/mail/delivery";
import { drainSubscriptionMail } from "@/services/subscriptions/outbox";

export async function deliverQueuedMail(database: Database) {
  const deliver = mailDelivery(database);
  const codes = await drainSignInCodes(database);
  const alerts = await drainSubscriptionMail(database, deliver);
  const proposals = await drainProposalMail(
    database,
    deliver,
    mailBaseUrl(),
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
    sent: codes.sent + alerts.sent + proposals.sent + reports.sent,
    failed: codes.failed + alerts.failed + proposals.failed + reports.failed,
  };
}
