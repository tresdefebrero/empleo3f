import { z } from "zod";
import { auditMutation } from "@/lib/admin/admin-audit";
import { applyAdminBatch } from "@/lib/admin/admin-bulk";
import { db } from "@/lib/data/db";
import { revalidateLocalized } from "@/lib/navigation/revalidate-localized";
import {
  getProposal,
  listProposals,
  reviewProposal,
} from "@/services/proposals/proposals";
import { idInput, page, proposalBatch } from "@/schemas/mcp/admin";
import { requireRecord, McpOperationError } from "../admin-results";
import { adminTool } from "../admin-tool";

export const proposalTools = [
  adminTool(
    "admin_list_proposals",
    "Consultar las propuestas confirmadas por estado.",
    z
      .object({
        status: z.enum(["pending", "approved", "rejected"]).default("pending"),
        page,
      })
      .strict(),
    ({ status, page }) => listProposals(status, page),
  ),
  adminTool(
    "admin_get_proposal",
    "Leer el contenido y la decisión de una propuesta confirmada.",
    idInput,
    ({ id }) => requireRecord(getProposal(id)),
  ),
  adminTool(
    "admin_review_proposal",
    "Aprobar o rechazar una propuesta pendiente con una nota interna opcional.",
    idInput.extend({
      decision: z.enum(["approved", "rejected"]),
      note: z.string().trim().max(2000).default(""),
    }),
    async ({ id, decision, note }, admin) => {
      const result = auditMutation(
        db(),
        admin.username,
        decision === "approved" ? "proposal.approve" : "proposal.reject",
        () => reviewProposal(id, decision, note),
      );
      if (result === "conflict")
        throw new McpOperationError(
          "La propuesta ya no admite esa decisión. Volvé a consultar el registro.",
        );
      if (result === "updated")
        await revalidateLocalized([
          "/admin",
          "/admin/propuestas",
          "/admin/propuestas/" + encodeURIComponent(id),
        ]);
      return { id, decision, changed: result === "updated" };
    },
    { write: true, idempotent: true },
  ),
  adminTool(
    "admin_batch_proposals",
    "Aprobar o rechazar hasta 100 propuestas pendientes en un mismo lote.",
    proposalBatch,
    async ({ action, ids }, admin) => {
      const database = db();
      const result = auditMutation(
        database,
        admin.username,
        "batch.proposals." + action,
        () =>
          applyAdminBatch(database, {
            kind: "proposals",
            action,
            entries: ids.map((id) => ({ id })),
          }),
      );
      if (result.error)
        throw new McpOperationError(
          "La selección o acción del lote es inválida.",
        );
      if (result.changed)
        await revalidateLocalized([
          "/admin",
          "/admin/propuestas",
          "/admin/propuestas/[id]",
        ]);
      return result;
    },
    { write: true, idempotent: true },
  ),
];
