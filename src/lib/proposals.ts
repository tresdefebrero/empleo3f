import { quickRequirements, screeningQuestions } from "./proposal-requirements";
import { z } from "zod";
import { db } from "./db";

const line = (max: number) => z.string().trim().min(1).max(max);
const optional = (max: number) =>
  z.string().trim().max(max).optional().default("");
const common = {
  requestId: z.uuid(),
  title: line(160),
  description: line(5000),
  contactName: line(160),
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
export const proposalSchema = z.discriminatedUnion("type", [
  z
    .object({
      ...common,
      type: z.literal("empleo"),
      organization: line(160),
      location: line(160),
      modality: line(120),
      quickRequirements: z
        .array(z.enum(quickRequirements))
        .max(quickRequirements.length)
        .optional(),
      screeningQuestions: z
        .array(z.enum(screeningQuestions))
        .max(screeningQuestions.length)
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
      availability: line(1000),
    })
    .strict(),
]);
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
export function saveProposal(proposal: Proposal) {
  const database = db(),
    payload = JSON.stringify(proposal);
  const added = database
    .prepare(
      "INSERT INTO proposals(id,kind,title,payload) VALUES(?,?,?,?) ON CONFLICT(id) DO NOTHING",
    )
    .run(proposal.requestId, proposal.type, proposal.title, payload);
  if (added.changes) return "created";
  const found = database
    .prepare("SELECT payload FROM proposals WHERE id=?")
    .get(proposal.requestId);
  return found?.payload === payload ? "duplicate" : "conflict";
}
export function reviewProposal(
  id: string,
  status: "approved" | "rejected",
  note: string,
) {
  const database = db();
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
export function listProposals(status: ProposalStatus, page: number) {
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
      "SELECT id,kind,title,created_at FROM proposals WHERE status=? ORDER BY created_at DESC,rowid DESC LIMIT ? OFFSET ?",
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
