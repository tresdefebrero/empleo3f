import { z } from "zod";
import { revalidatePath } from "next/cache";
import { auditMutation } from "@/lib/admin/admin-audit";
import { applyAdminBatch } from "@/lib/admin/admin-bulk";
import {
  db,
  deleteJob,
  getAdminJobDetails,
  listAdminJobs,
  saveJobWithResult,
  setJobPublication,
} from "@/lib/data/db";
import { revalidateLocalized } from "@/lib/navigation/revalidate-localized";
import {
  idInput,
  offerBatch,
  offerInput,
  revisedOffer,
  search,
} from "@/schemas/mcp/admin";
import { requireRecord, McpOperationError } from "../admin-results";
import { adminTool } from "../admin-tool";

async function refreshOffers(id?: string) {
  await revalidateLocalized([
    "/",
    "/ofertas",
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
  revalidatePath("/sitemap.xml");
}

function normalize(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("es");
}

export const offerTools = [
  adminTool(
    "admin_list_offers",
    "Listar las ofertas del panel, incluidos los borradores y el archivo. Devuelve la revisión requerida para editarlas.",
    z
      .object({
        query: search,
        publication: z.enum(["draft", "published", "archived"]).optional(),
        status: z.enum(["open", "closed", "unverified"]).optional(),
        offset: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER).default(0),
        limit: z.number().int().min(1).max(100).default(25),
      })
      .strict(),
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
    z.object({ offer: offerInput }).strict(),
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
    revisedOffer.extend({ offer: offerInput }),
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
    revisedOffer.extend({
      publication: z.enum(["draft", "published", "archived"]),
    }),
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
    revisedOffer.extend({ confirm: z.literal(true) }),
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
