import { offsetPage } from "@/utils/tables/pagination";
import { compareTableValues } from "@/utils/tables/sort";
import { publicationLabels, statuses } from "@/constants/admin/publication";
import { filterMcpOffers } from "@/services/mcp/offer-search";
import { revalidateOfferViews } from "@/lib/cache/revalidate-offers";
import { auditMutation } from "@/services/audit/admin-audit";
import { applyAdminBatch } from "@/services/admin/bulk";
import { db } from "@/database/connection";
import {
  deleteJob,
  saveJobWithResult,
  setJobPublication,
} from "@/services/offers/writes";
import { getAdminJobDetails, listAdminJobs } from "@/services/offers/queries";
import { offerBatch } from "@/schemas/mcp/offers/batch";
import { offerCreate } from "@/schemas/mcp/offers/create";
import { offerDelete } from "@/schemas/mcp/offers/delete";
import { offerList } from "@/schemas/mcp/offers/list";
import { offerPublicationChange } from "@/schemas/mcp/offers/publication";
import { offerUpdate } from "@/schemas/mcp/offers/update";
import { idInput } from "@/schemas/mcp/shared/record";
import { requireRecord, McpOperationError } from "../admin-results";
import { adminTool } from "../admin-tool";

export const offerTools = [
  adminTool(
    "admin_list_offers",
    "Listar las ofertas del panel con filtros y orden, incluidos los borradores y el archivo. Devuelve la revisión requerida para editarlas.",
    offerList,
    ({ query, publication, status, offset, limit, orden, dir = "asc" }) => {
      const available = listAdminJobs().filter(
        (job) =>
          (!publication || job.publication === publication) &&
          (!status || job.status === status),
      );
      const matching = [...filterMcpOffers(available, query)];
      if (orden) {
        const value = (job: (typeof matching)[number]) =>
          ({
            puesto: job.title,
            ubicacion: job.location,
            estado: statuses[job.status],
            publicacion: publicationLabels[job.publication],
            postulaciones: job.applicationCount,
          })[orden];
        matching.sort((a, b) => compareTableValues(value(a), value(b), dir));
      }
      const page = offsetPage(matching, offset, limit);
      return {
        total: page.total,
        nextOffset: page.nextOffset,
        offers: page.items.map(
          ({
            id,
            title,
            location,
            status,
            publication,
            revision,
            applicationCount,
          }) => ({
            id,
            title,
            location,
            status,
            publication,
            revision,
            applicationCount,
          }),
        ),
      };
    },
  ),
  adminTool(
    "admin_get_offer",
    "Leer una oferta del panel con su formulario y revisión.",
    idInput,
    ({ id }) => requireRecord(getAdminJobDetails(id)),
  ),
  adminTool(
    "admin_create_offer",
    "Crear una oferta. Si se omite publication, se guarda como borrador.",
    offerCreate,
    async ({ offer }, admin) => {
      const saved = auditMutation(db(), admin.username, "job.create", () =>
        saveJobWithResult(undefined, {
          ...offer,
          publication: offer.publication ?? "draft",
        }),
      );
      await revalidateOfferViews(saved.id);
      return requireRecord(getAdminJobDetails(saved.id));
    },
    { write: true },
  ),
  adminTool(
    "admin_update_offer",
    "Guardar el contenido y el formulario de una oferta en su revisión vigente.",
    offerUpdate,
    async ({ id, revision, offer }, admin) => {
      const saved = auditMutation(db(), admin.username, "job.update", () =>
        saveJobWithResult(id, offer, revision),
      );
      if (saved.changed) await revalidateOfferViews(id);
      return requireRecord(getAdminJobDetails(id));
    },
    { write: true },
  ),
  adminTool(
    "admin_set_offer_publication",
    "Publicar, retirar, archivar o restaurar una oferta según su revisión vigente.",
    offerPublicationChange,
    async ({ id, revision, publication }, admin) => {
      const action =
        publication === "archived"
          ? "job.archive"
          : publication === "published"
            ? "job.publish"
            : getAdminJobDetails(id)?.publication === "archived"
              ? "job.restore"
              : "job.unpublish";
      const result = auditMutation(db(), admin.username, action, () =>
        setJobPublication(id, publication, revision),
      );
      if (result === "updated") await revalidateOfferViews(id);
      return requireRecord(getAdminJobDetails(id));
    },
    { write: true },
  ),
  adminTool(
    "admin_delete_offer",
    "Eliminar definitivamente una oferta con confirmación expresa y revisión vigente.",
    offerDelete,
    async ({ id, revision }, admin) => {
      auditMutation(db(), admin.username, "job.delete", () =>
        deleteJob(id, revision),
      );
      await revalidateOfferViews(id);
      return { id, deleted: true };
    },
    { write: true, destructive: true },
  ),
  adminTool(
    "admin_batch_offers",
    "Aplicar una acción del panel a hasta 100 ofertas. Incluir la revisión vigente de cada una.",
    offerBatch,
    async ({ action, entries }, admin) => {
      const database = db();
      const result = auditMutation(
        database,
        admin.username,
        "batch.offers." + action,
        () => applyAdminBatch(database, { kind: "offers", action, entries }),
      );
      if (result.error)
        throw new McpOperationError(
          "La selección o acción del lote es inválida.",
        );
      if (result.changed) await revalidateOfferViews();
      return result;
    },
    { write: true },
  ),
];
