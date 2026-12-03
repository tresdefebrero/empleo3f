import { and, count, eq, gt, isNotNull, lte, sql } from "drizzle-orm";
import {
  proposalConfirmationMail,
  proposalSubmissionQueue,
  proposals,
} from "./schema";
import {
  sqlOrder,
  tableSort,
  proposalSortColumns,
  type SortQuery,
} from "./admin-sort";
import { timeSlots, workSchedules } from "./proposal-availability";
import {
  quickRequirements,
  maxScreeningQuestions,
  maxScreeningQuestionLength,
} from "./proposal-requirements";
import { z } from "zod";
import { proposalLocations, remoteLocation } from "./proposal-locations";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import type { Database } from "./database";
import { applicationFieldError } from "./application-validation";
import { db, setupProposalConfirmations, transaction } from "./db";

const line = (max: number) => z.string().trim().min(1).max(max);
const optional = (max: number) =>
  z.string().trim().max(max).optional().default("");
// Sigue siendo válido para reintentos de formularios anteriores.
const acceptedRequirements = [
  ...quickRequirements,
  "Experiencia en manejo de autoelevador (clark)",
] as const;
const common = {
  requestId: z.uuid(),
  title: line(160),
  description: line(5000),
  contactName: line(160),
  contactPhone: line(80).refine(
    (v) => !applicationFieldError("tel", "Teléfono", v),
    "Ingresá un teléfono válido.",
  ),
  contactEmail: z
    .string()
    .trim()
    .email()
    .max(254)
    .transform((email) => email.toLowerCase()),
  organization: optional(160),
  location: optional(160),
  modality: optional(120),
  requirements: optional(5000),
  audience: optional(1000),
  availability: optional(1000),
};
export const proposalSchema = z
  .discriminatedUnion("type", [
    z
      .object({
        ...common,
        type: z.literal("empleo"),
        organization: line(160),
        location: z.enum([...proposalLocations, remoteLocation]),
        address: z.string().trim().max(250).optional(),
        modality: line(120),
        quickRequirements: z
          .array(z.enum(acceptedRequirements))
          .max(acceptedRequirements.length)
          .optional(),
        screeningQuestions: z
          .array(line(maxScreeningQuestionLength))
          .max(maxScreeningQuestions)
          .optional(),
        cudOutreach: z.boolean().optional(),
        offersAdjustments: z.boolean().optional(),
      })
      .strict(),
    z
      .object({
        ...common,
        type: z.literal("habilidad"),
        audience: line(1000),
        workSchedule: z.enum(workSchedules).optional(),
        timeSlots: z.array(z.enum(timeSlots)).max(timeSlots.length).optional(),
      })
      .strict(),
  ])
  .refine(
    (p) =>
      p.type !== "habilidad" ||
      Boolean(p.availability || p.workSchedule || p.timeSlots?.length),
    { path: ["availability"], message: "Indicá tu disponibilidad." },
  )
  .transform((proposal) => {
    if (
      proposal.type === "empleo" &&
      (proposal.location === remoteLocation || !proposal.address)
    ) {
      return { ...proposal, address: undefined };
    }
    return proposal;
  });
export type Proposal = z.infer<typeof proposalSchema>;
export const statusLabels = {
  pending: "Pendiente",
  approved: "Aprobada",
  rejected: "Rechazada",
} as const;
export const typeLabels = {
  empleo: "Oferta de empleo",
  habilidad: "Propuesta de habilidad",
} as const;
export type ProposalStatus = keyof typeof statusLabels;
const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");
const day = 24 * 3600000;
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
    const recent = database.get(
      sql`SELECT count(*) AS n FROM proposal_confirmation_mail m JOIN proposal_submission_queue q ON q.id=m.proposal_id WHERE q.recipient_hash=${recipient} AND m.issued>${now - 3600000}`,
    );
    if (Number(recent?.n) >= 5) return "limited";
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
        expires: now + day,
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
  setupProposalConfirmations(database);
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
        const url = new URL("/propuestas/confirmar", base);
        url.searchParams.set("token", String(row.secret));
        await send(
          {
            to: p.contactEmail,
            subject: "Confirmá tu propuesta en Empleo 3F",
            text:
              "Recibimos tu propuesta. Referencia: " +
              p.requestId +
              ". Para enviarla al equipo de revisión, confirmá tu correo dentro de las próximas 24 horas.\n\n" +
              url.href +
              "\n\nSi no enviaste esta propuesta, podés ignorar el mensaje.",
          },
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
