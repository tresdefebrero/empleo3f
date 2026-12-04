import { randomUUID } from "node:crypto";
import { deliveryRetryDelayMs } from "@/services/mail/retry";
import { and, eq, gt, isNotNull, lte, sql } from "drizzle-orm";
import { minuteMs } from "@/constants/time";
import { proposalConfirmationMail } from "@/database/schema/proposals/confirmation-mail";
import { proposalSubmissionQueue } from "@/database/schema/proposals/submission";
import { proposalConfirmation } from "@/services/mail/templates/confirmation";
import type { Database } from "@/types/database/connection";
import type { Delivery } from "@/types/mail/message";
import type { Proposal } from "@/types/proposals/contracts";

export async function drainProposalMail(
  database: Database,
  send: Delivery,
  base: string,
  now = Date.now(),
  limit = 50,
) {
  database
    .update(proposalConfirmationMail)
    .set({ secret: null, lease: null })
    .where(
      and(
        isNotNull(proposalConfirmationMail.secret),
        lte(proposalConfirmationMail.expires, now),
      ),
    )
    .run();
  let sent = 0,
    failed = 0;
  for (let i = 0; i < limit; i++) {
    const lease = randomUUID();
    const next = database
      .select({ digest: proposalConfirmationMail.digest })
      .from(proposalConfirmationMail)
      .where(
        and(
          isNotNull(proposalConfirmationMail.secret),
          gt(proposalConfirmationMail.expires, now),
          lte(proposalConfirmationMail.available, now),
        ),
      )
      .orderBy(proposalConfirmationMail.issued, sql`rowid`)
      .limit(1);
    const row = database
      .update(proposalConfirmationMail)
      .set({
        available: now + 2 * minuteMs,
        attempts: sql`${proposalConfirmationMail.attempts} + 1`,
        lease,
      })
      .where(eq(proposalConfirmationMail.digest, next))
      .returning()
      .get();
    if (!row) break;
    const leaseFilter = and(
      eq(proposalConfirmationMail.digest, row.digest),
      eq(proposalConfirmationMail.lease, lease),
    );
    const staged = database
      .select({ payload: proposalSubmissionQueue.payload })
      .from(proposalSubmissionQueue)
      .where(eq(proposalSubmissionQueue.id, row.proposal_id))
      .get();
    try {
      if (staged?.payload) {
        const p = JSON.parse(String(staged.payload)) as Proposal;
        await send(
          proposalConfirmation({
            to: p.contactEmail,
            kind: p.type,
            id: p.requestId,
            base,
            token: String(row.secret),
          }),
          "empleo3f-propuesta-" + row.digest,
        );
        sent++;
      }
      database
        .update(proposalConfirmationMail)
        .set({ secret: null, lease: null })
        .where(leaseFilter)
        .run();
    } catch {
      failed++;
      database
        .update(proposalConfirmationMail)
        .set({
          lease: null,
          available: now + deliveryRetryDelayMs(Number(row.attempts)),
        })
        .where(leaseFilter)
        .run();
    }
  }
  return { sent, failed };
}
