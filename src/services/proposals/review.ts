import { and, count, eq, sql } from "drizzle-orm";
import { proposalSortColumns } from "@/constants/admin/sort";
import { db } from "@/database/connection";
import { proposals } from "@/database/schema/proposals/proposal";
import { sqlOrder } from "@/database/sql-order";
import { tableSort } from "@/utils/tables/sort";
import type { Proposal } from "@/types/proposals/contracts";
import type { ProposalStatus } from "@/types/proposals/proposals";
import type { SortQuery } from "@/types/tables/sort";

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
      title: row.title,
      status: row.status as ProposalStatus,
      created: String(row.created_at),
      reviewed: row.reviewed_at ? String(row.reviewed_at) : null,
      note: String(row.review_note),
      offerId: row.offer_id,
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

export function proposalCountsByKindAndStatus() {
  return db().select({ kind: proposals.kind, status: proposals.status, total: count() })
    .from(proposals).groupBy(proposals.kind, proposals.status).all();
}
