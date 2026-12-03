import { revalidatePublicOffers } from "@/lib/offers/revalidate-public-offers";
import { auditMutation } from "@/services/audit/admin-audit";
import { applyAdminBatch } from "@/lib/admin/admin-bulk";
import { db } from "@/services/database/connection";
import {
  deleteJob,
  saveJobWithResult,
  setJobPublication,
} from "@/services/offers/writes";
import { getAdminJobDetails, listAdminJobs } from "@/services/offers/queries";
import { revalidateLocalized } from "@/lib/navigation/revalidate-localized";
import { offerBatch } from "@/schemas/mcp/offers/batch";
import { offerCreate } from "@/schemas/mcp/offers/create";
import { offerDelete } from "@/schemas/mcp/offers/delete";
import { offerList } from "@/schemas/mcp/offers/list";
import { offerPublicationChange } from "@/schemas/mcp/offers/publication";
import { offerUpdate } from "@/schemas/mcp/offers/update";
import { idInput } from "@/schemas/mcp/shared/record";
import { requireRecord, McpOperationError } from "../admin-results";
import { adminTool } from "../admin-tool";

async function refreshOffers(id?: string) {
  revalidatePublicOffers();
  await revalidateLocalized([
    "/",
    "/admin",
    "/admin/ofertas",
    "/admin/ofertas/archivo",
    "/admin/postulaciones",
    ...(id
      ? [
          "/ofertas/" + encodeURIComponent(id),
          "/ofertas/" + encodeURIComponent(id) + "/postular",
          "/admin/ofertas/" + encodeURIComponent(id),
        ]
      : ["/ofertas/[id]", "/ofertas/[id]/postular", "/admin/ofertas/[id]"]),
  ]);
}

function normalize(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("es");
}

export const offerTools = [
  adminTool(
    "admin_list_offers",
    "Listar las ofertas del panel, incluidos los borradores y el archivo. Devuelve la revisión requerida para editarlas.",
    offerList,
    ({ query, publication, status, offset, limit }) => {
      const term = normalize(query);
      const rows = listAdminJobs().filter(
        (job) =>
          (!publication || job.publication === publication) &&
          (!status || job.status === status) &&
          (!term ||
            normalize([job.id, job.title, job.location].join(" ")).includes(
              term,
            )),
      );
      return {
        total: rows.length,
        nextOffset: offset + limit < rows.length ? offset + limit : null,
        offers: rows
          .slice(offset, offset + limit)
          .map(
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
      await refreshOffers(saved.id);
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
      if (saved.changed) await refreshOffers(id);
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
      if (result === "updated") await refreshOffers(id);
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
      await refreshOffers(id);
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
      if (result.changed) await refreshOffers();
      return result;
    },
    { write: true },
  ),
];
