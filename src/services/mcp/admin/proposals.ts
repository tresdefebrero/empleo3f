import { auditMutation } from "@/services/audit/admin-audit";
import { applyAdminBatch } from "@/services/admin/bulk";
import { db } from "@/database/connection";
import { revalidateOfferViews } from "@/lib/cache/revalidate-offers";
import { revalidateProposalViews } from "@/lib/cache/revalidate-proposals";
import {
  getProposal,
  listProposals,
  reviewProposal,
} from "@/services/proposals/review";
import { promoteProposal } from "@/services/proposals/promotion";
import { proposalBatch } from "@/schemas/mcp/proposals/batch";
import { proposalList } from "@/schemas/mcp/proposals/list";
import { promoteProposalInput } from "@/schemas/mcp/proposals/promotion";
import { reviewProposalInput } from "@/schemas/mcp/proposals/review";
import { idInput } from "@/schemas/mcp/shared/record";
import { requireRecord, McpOperationError } from "../admin-results";
import { adminTool } from "../admin-tool";

export const proposalTools = [
  adminTool(
    "admin_list_proposals",
    "Consultar por estado las propuestas confirmadas, incluidas las inscripciones de empresas en Mi Primer Empleo.",
    proposalList,
    ({ status, page, orden, dir }) => listProposals(status, page, { orden, dir }),
  ),
  adminTool(
    "admin_get_proposal",
    "Leer el contenido privado y la decisión de una propuesta o inscripción confirmada.",
    idInput,
    ({ id }) => requireRecord(getProposal(id)),
  ),
  adminTool(
    "admin_review_proposal",
    "Confirmar la aprobación o rechazo definitivo de una propuesta pendiente. Admite una nota interna opcional.",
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
      if (result === "updated") await revalidateProposalViews(id);
      return { id, decision, changed: result === "updated" };
    },
    { write: true, destructive: true, idempotent: true },
  ),
  adminTool(
    "admin_batch_proposals",
    "Confirmar la aprobación o rechazo definitivo de hasta 100 propuestas pendientes en un mismo lote.",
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
      if (result.changed) await revalidateProposalViews();
      return result;
    },
    { write: true, destructive: true, idempotent: true },
  ),
  adminTool(
    "admin_promote_proposal",
    "Confirmar la creación y publicación de una oferta abierta a partir de una propuesta de empleo aprobada. Usá los datos de la propuesta o enviá la oferta editada.",
    promoteProposalInput,
    async ({ id, offer }, admin) => {
      const database = db();
      const saved = auditMutation(
        database,
        admin.username,
        "proposal.promote",
        () =>
          promoteProposal(
            id,
            offer && { ...offer, status: "open", publication: "published" },
            database,
          ),
      );
      if (saved.changed) {
        await revalidateOfferViews(saved.id);
        await revalidateProposalViews(id);
      }
      return { proposalId: id, offerId: saved.id, changed: saved.changed };
    },
    { write: true, destructive: true, idempotent: true, openWorld: true },
  ),
];
