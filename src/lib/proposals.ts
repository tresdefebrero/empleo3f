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
import type { DatabaseSync } from "node:sqlite";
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
      .prepare("SELECT payload FROM proposals WHERE id=?")
      .get(id);
    if (reviewed)
      return reviewed.payload === payload ? "confirmed" : "conflict";
    const staged = database
      .prepare("SELECT payload FROM proposal_submission_queue WHERE id=?")
      .get(id);
    if (staged && staged.payload !== payload) return "conflict";
    if (
      staged &&
      database
        .prepare(
          "SELECT 1 FROM proposal_confirmation_mail WHERE proposal_id=? AND expires>?",
        )
        .get(id, now)
    )
      return "duplicate";
    const recipient = digest(proposal.contactEmail);
    const recent = database
      .prepare(
        `SELECT count(*) AS n FROM proposal_confirmation_mail m JOIN proposal_submission_queue q ON q.id=m.proposal_id WHERE q.recipient_hash=? AND m.issued>?`,
      )
      .get(recipient, now - 3600000);
    if (Number(recent?.n) >= 5) return "limited";
    if (!staged)
      database
        .prepare("INSERT INTO proposal_submission_queue VALUES(?,?,?)")
        .run(id, payload, recipient);
    const token = randomBytes(32).toString("hex");
    database
      .prepare(
        "INSERT INTO proposal_confirmation_mail(digest,proposal_id,issued,expires,secret) VALUES(?,?,?,?,?)",
      )
      .run(digest(token), id, now, now + day, token);
    return staged ? "renewed" : "created";
  });
}
function confirmationRow(token: string) {
  if (!/^[a-f0-9]{64}$/.test(token)) return undefined;
  return db()
    .prepare(
      "SELECT m.expires,m.consumed_at,m.proposal_id,q.payload FROM proposal_confirmation_mail m JOIN proposal_submission_queue q ON q.id=m.proposal_id WHERE digest=?",
    )
    .get(digest(token));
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
    const p = JSON.parse(String(row.payload)) as Proposal;
    database
      .prepare("INSERT INTO proposals(id,kind,title,payload) VALUES(?,?,?,?)")
      .run(p.requestId, p.type, p.title, row.payload);
    database
      .prepare(
        "UPDATE proposal_confirmation_mail SET consumed_at=?,secret=NULL,lease=NULL WHERE digest=?",
      )
      .run(now, digest(token));
    database
      .prepare("UPDATE proposal_submission_queue SET payload=NULL WHERE id=?")
      .run(p.requestId);
    return "confirmed";
  });
}
type Send = (
  message: { to: string; subject: string; text: string },
  id: string,
) => Promise<void>;
export async function drainProposalMail(
  database: DatabaseSync,
  send: Send,
  base: string,
  now = Date.now(),
  limit = 50,
) {
  setupProposalConfirmations(database);
  database
    .prepare(
      "UPDATE proposal_confirmation_mail SET secret=NULL,lease=NULL WHERE secret IS NOT NULL AND expires<=?",
    )
    .run(now);
  let sent = 0,
    failed = 0;
  for (let i = 0; i < limit; i++) {
    const lease = randomUUID();
    const row = database
      .prepare(
        `UPDATE proposal_confirmation_mail SET available=?,attempts=attempts+1,lease=? WHERE digest=(SELECT digest FROM proposal_confirmation_mail WHERE secret IS NOT NULL AND expires>? AND available<=? ORDER BY issued,rowid LIMIT 1) RETURNING *`,
      )
      .get(now + 120000, lease, now, now);
    if (!row) break;
    const staged = database
      .prepare("SELECT payload FROM proposal_submission_queue WHERE id=?")
      .get(row.proposal_id);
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
        .prepare(
          "UPDATE proposal_confirmation_mail SET secret=NULL,lease=NULL WHERE digest=? AND lease=?",
        )
        .run(row.digest, lease);
    } catch {
      failed++;
      const wait = Math.min(
        3600000,
        30000 * 2 ** Math.min(Number(row.attempts) - 1, 7),
      );
      database
        .prepare(
          "UPDATE proposal_confirmation_mail SET lease=NULL,available=? WHERE digest=? AND lease=?",
        )
        .run(now + wait, row.digest, lease);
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
    .prepare(
      "UPDATE proposals SET status=?,review_note=?,reviewed_at=CURRENT_TIMESTAMP WHERE id=? AND status='pending'",
    )
    .run(status, note, id);
  if (updated.changes) return "updated";
  const found = database
    .prepare("SELECT status,review_note FROM proposals WHERE id=?")
    .get(id);
  return found?.status === status && found.review_note === note
    ? "unchanged"
    : "conflict";
}
export function getProposal(id: string) {
  const row = db().prepare("SELECT * FROM proposals WHERE id=?").get(id);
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
      .prepare("SELECT COUNT(*) n FROM proposals WHERE status=?")
      .get(status)?.n || 0,
  );
  const current = Math.min(
    Math.max(1, page),
    Math.max(1, Math.ceil(total / size)),
  );
  const rows = database
    .prepare(
      `SELECT id,kind,title,created_at FROM proposals WHERE status=? ORDER BY ${sqlOrder(proposalSortColumns, tableSort(query, proposalSortColumns, "fecha", "desc"), "rowid DESC")} LIMIT ? OFFSET ?`,
    )
    .all(status, size, (current - 1) * size);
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
    .prepare("SELECT id FROM proposals WHERE status=?")
    .all(status)
    .map((row) => ({ id: String(row.id) }));
}
