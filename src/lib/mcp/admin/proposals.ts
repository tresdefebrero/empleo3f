import { auditMutation } from "@/services/audit/admin-audit";
import { applyAdminBatch } from "@/lib/admin/admin-bulk";
import { db } from "@/services/database/connection";
import { revalidateLocalized } from "@/lib/navigation/revalidate-localized";
import {
  getProposal,
  listProposals,
  reviewProposal,
} from "@/services/proposals/proposals";
import { proposalBatch } from "@/schemas/mcp/proposals/batch";
import { proposalList } from "@/schemas/mcp/proposals/list";
import { reviewProposalInput } from "@/schemas/mcp/proposals/review";
import { idInput } from "@/schemas/mcp/shared/record";
import { requireRecord, McpOperationError } from "../admin-results";
import { adminTool } from "../admin-tool";

export const proposalTools = [
  adminTool(
    "admin_list_proposals",
    "Consultar las propuestas confirmadas por estado.",
    proposalList,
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
    reviewProposalInput,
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
