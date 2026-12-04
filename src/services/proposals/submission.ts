import { randomBytes } from "node:crypto";
import { sha256Hex } from "@/utils/crypto/sha256";
import { and, count, eq, gt, sql } from "drizzle-orm";
import { dayMs, hourMs } from "@/constants/time";
import { db } from "@/database/connection";
import { proposalConfirmationMail } from "@/database/schema/proposals/confirmation-mail";
import { proposals } from "@/database/schema/proposals/proposal";
import { proposalSubmissionQueue } from "@/database/schema/proposals/submission";
import { transaction } from "@/database/transaction";
import type { Proposal } from "@/types/proposals/contracts";


export function saveProposal(proposal: Proposal, now = Date.now()) {
  const database = db(),
    payload = JSON.stringify(proposal),
    id = proposal.requestId;

  return transaction(database, () => {
    const reviewed = database
      .select({ payload: proposals.payload })
      .from(proposals)
      .where(eq(proposals.id, id))
      .get();
    if (reviewed)
      return reviewed.payload === payload ? "confirmed" : "conflict";
    const staged = database
      .select({ payload: proposalSubmissionQueue.payload })
      .from(proposalSubmissionQueue)
      .where(eq(proposalSubmissionQueue.id, id))
      .get();
    if (staged && staged.payload !== payload) return "conflict";
    if (
      staged &&
      database
        .select({ exists: sql<number>`1` })
        .from(proposalConfirmationMail)
        .where(
          and(
            eq(proposalConfirmationMail.proposal_id, id),
            gt(proposalConfirmationMail.expires, now),
          ),
        )
        .get()
    )
      return "duplicate";
    const recipient = sha256Hex(proposal.contactEmail);
    const recent = database
      .select({ n: count() })
      .from(proposalConfirmationMail)
      .innerJoin(
        proposalSubmissionQueue,
        eq(proposalSubmissionQueue.id, proposalConfirmationMail.proposal_id),
      )
      .where(
        and(
          eq(proposalSubmissionQueue.recipient_hash, recipient),
          gt(proposalConfirmationMail.issued, now - hourMs),
        ),
      )
      .get()!;
    if (recent.n >= 5) return "limited";
    if (!staged)
      database
        .insert(proposalSubmissionQueue)
        .values({ id, payload, recipient_hash: recipient })
        .run();
    const token = randomBytes(32).toString("hex");
    database
      .insert(proposalConfirmationMail)
      .values({
        digest: sha256Hex(token),
        proposal_id: id,
        issued: now,
        expires: now + dayMs,
        secret: token,
      })
      .run();
    return staged ? "renewed" : "created";
  });
}

function confirmationRow(token: string) {
  if (!/^[a-f0-9]{64}$/.test(token)) return undefined;
  return db()
    .select({
      expires: proposalConfirmationMail.expires,
      consumed_at: proposalConfirmationMail.consumed_at,
      payload: proposalSubmissionQueue.payload,
    })
    .from(proposalConfirmationMail)
    .innerJoin(
      proposalSubmissionQueue,
      eq(proposalSubmissionQueue.id, proposalConfirmationMail.proposal_id),
    )
    .where(eq(proposalConfirmationMail.digest, sha256Hex(token)))
    .get();
}

function tokenStatus(row: ReturnType<typeof confirmationRow>, now: number) {
  if (!row) return "invalid";
  if (row.consumed_at !== null) return "already_confirmed";
  if (Number(row.expires) <= now) return "expired";
  return row.payload ? "valid" : "invalid";
}

export function inspectProposal(token: string, now = Date.now()) {
  return tokenStatus(confirmationRow(token), now);
}

export function confirmProposal(token: string, now = Date.now()) {
  const database = db();
  return transaction(database, () => {
    const row = confirmationRow(token),
      status = tokenStatus(row, now);
    if (!row) return "invalid";
    if (status !== "valid") return status;
    if (!row.payload) return "invalid";
    const p = JSON.parse(row.payload) as Proposal;
    database
      .insert(proposals)
      .values({
        id: p.requestId,
        kind: p.type,
        title: p.type === "primer-empleo" ? p.organization : p.title,
        payload: row.payload,
      })
      .run();
    database
      .update(proposalConfirmationMail)
      .set({ consumed_at: now, secret: null, lease: null })
      .where(eq(proposalConfirmationMail.digest, sha256Hex(token)))
      .run();
    database
      .update(proposalSubmissionQueue)
      .set({ payload: null })
      .where(eq(proposalSubmissionQueue.id, p.requestId))
      .run();
    return "confirmed";
  });
}
