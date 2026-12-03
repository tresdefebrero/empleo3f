import { proposalConfirmation } from "@/services/mail/templates/confirmation";
import { dayMs } from "@/constants/time";
import { statusLabels } from "@/constants/proposals";
import { proposalSortColumns } from "@/constants/admin/sort";

export { statusLabels, typeLabels } from "@/constants/proposals";
import { and, count, eq, gt, isNotNull, lte, sql } from "drizzle-orm";
import { proposalConfirmationMail } from "@/services/proposals/schema/confirmation-mail";
import { proposalSubmissionQueue } from "@/services/proposals/schema/submission";
import { proposals } from "@/services/proposals/schema/proposal";
import { sqlOrder, tableSort, type SortQuery } from "@/lib/admin/admin-sort";

import type { Proposal } from "@/schemas/proposals/submission";

import { createHash, randomBytes, randomUUID } from "node:crypto";
import type { Database } from "@/services/database/connection";
import { db } from "@/services/database/connection";
import { transaction } from "@/services/database/transaction";

export type ProposalStatus = keyof typeof statusLabels;
const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");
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
    const recipient = digest(proposal.contactEmail);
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
          gt(proposalConfirmationMail.issued, now - 3600000),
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
        digest: digest(token),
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
    .where(eq(proposalConfirmationMail.digest, digest(token)))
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
        title: p.title,
        payload: row.payload,
      })
      .run();
    database
      .update(proposalConfirmationMail)
      .set({ consumed_at: now, secret: null, lease: null })
      .where(eq(proposalConfirmationMail.digest, digest(token)))
      .run();
    database
      .update(proposalSubmissionQueue)
      .set({ payload: null })
      .where(eq(proposalSubmissionQueue.id, p.requestId))
      .run();
    return "confirmed";
  });
}
type Send = (
  message: { to: string; subject: string; text: string },
  id: string,
) => Promise<void>;
export async function drainProposalMail(
  database: Database,
  send: Send,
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
        available: now + 120000,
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
      const wait = Math.min(
        3600000,
        30000 * 2 ** Math.min(Number(row.attempts) - 1, 7),
      );
      database
        .update(proposalConfirmationMail)
        .set({ lease: null, available: now + wait })
        .where(leaseFilter)
        .run();
    }
  }
  return { sent, failed };
}
export function reviewProposal(
  id: string,
  status: "approved" | "rejected",
  note: string,
  database = db(),
) {
  const updated = database
    .update(proposals)
    .set({
      status: status,
      review_note: note,
      reviewed_at: sql`CURRENT_TIMESTAMP`,
    })
    .where(and(eq(proposals.id, id), eq(proposals.status, "pending")))
    .run();
  if (updated.changes) return "updated";
  const found = database
    .select({ status: proposals.status, review_note: proposals.review_note })
    .from(proposals)
    .where(eq(proposals.id, id))
    .get();
  return found?.status === status && found.review_note === note
    ? "unchanged"
    : "conflict";
}
export function getProposal(id: string) {
  const row = db().select().from(proposals).where(eq(proposals.id, id)).get();
  return (
    row && {
      proposal: JSON.parse(String(row.payload)) as Proposal,
      status: row.status as ProposalStatus,
      created: String(row.created_at),
      reviewed: row.reviewed_at ? String(row.reviewed_at) : null,
      note: String(row.review_note),
    }
  );
}
export function listProposals(
  status: ProposalStatus,
  page: number,
  query: SortQuery = {},
) {
  const database = db(),
    size = 25;
  const total = Number(
    database
      .select({ n: count() })
      .from(proposals)
      .where(eq(proposals.status, status))
      .get()?.n || 0,
  );
  const current = Math.min(
    Math.max(1, page),
    Math.max(1, Math.ceil(total / size)),
  );
  const rows = database
    .select({
      id: proposals.id,
      kind: proposals.kind,
      title: proposals.title,
      created_at: proposals.created_at,
    })
    .from(proposals)
    .where(eq(proposals.status, status))
    .orderBy(
      sql.raw(
        sqlOrder(
          proposalSortColumns,
          tableSort(query, proposalSortColumns, "fecha", "desc"),
          "rowid DESC",
        ),
      ),
    )
    .limit(size)
    .offset((current - 1) * size)
    .all();
  return {
    total,
    page: current,
    pages: Math.ceil(total / size),
    rows: rows.map((row) => ({
      id: String(row.id),
      kind: row.kind as Proposal["type"],
      title: String(row.title),
      created: String(row.created_at),
    })),
  };
}

export function proposalSelection(status: ProposalStatus) {
  return db()
    .select({ id: proposals.id })
    .from(proposals)
    .where(eq(proposals.status, status))
    .all()
    .map((row) => ({ id: String(row.id) }));
}
