import { apiTranslator } from "@/i18n/messages";
import { absolute } from "@/lib/seo/seo";
import { auditMutation } from "@/services/audit/admin-audit";
import {
  applicationDetail,
  readApplicationCv,
  setApplicationReview,
} from "@/services/applications/inspection";
import { db } from "@/database/connection";
import {
  listJobApplications,
  searchAdminApplications,
} from "@/services/applications/queries";
import { setApplicationDismissed } from "@/services/applications/writes";
import { revalidateLocalized } from "@/lib/cache/revalidate-localized";
import {
  createApplicationPdf,
  createOfferApplicationsPdf,
} from "@/services/applications/application-pdf";
import { queueApplicationEmailResult } from "@/services/applications/application-email";
import { applicationDetailInput } from "@/schemas/mcp/applications/detail";
import { dismissApplication } from "@/schemas/mcp/applications/dismissal";
import { emailApplication } from "@/schemas/mcp/applications/email";
import { applicantList } from "@/schemas/mcp/applications/offer-list";
import { reviewApplication } from "@/schemas/mcp/applications/review";
import { applicationSearch } from "@/schemas/mcp/applications/search";
import { idInput } from "@/schemas/mcp/shared/record";
import { requireRecord, McpOperationError, toolPdf } from "../admin-results";
import { adminTool } from "../admin-tool";

const t = apiTranslator("adminApplicationFeedback");

export const applicationTools = [
  adminTool(
    "admin_search_applications",
    "Buscar postulaciones del panel por persona, contacto, oferta o estado.",
    applicationSearch,
    searchAdminApplications,
  ),
  adminTool(
    "admin_list_offer_applications",
    "Listar las postulaciones de una oferta, con paginación y orden.",
    applicantList,
    ({ id, page, app, orden, dir }) =>
      requireRecord(listJobApplications(id, page, app, { orden, dir })),
  ),
  adminTool(
    "admin_get_application",
    "Leer el detalle y el enlace privado de una postulación. full incluye todas las respuestas.",
    applicationDetailInput,
    ({ id, full }, admin) => {
      const detail = requireRecord(
        applicationDetail(id, { channel: "mcp", ...admin }, full),
      );
      const shareUrl = detail.jobId
        ? absolute(
            "/admin/login?" +
              new URLSearchParams({ oferta: detail.jobId, postulacion: id }),
          )
        : null;
      return { ...detail, shareUrl };
    },
  ),
  adminTool(
    "admin_download_application_cv",
    "Descargar el CV como recurso PDF y registrar la descarga para esta credencial MCP.",
    idInput,
    ({ id }, admin) => ({
      id,
      bytes: requireRecord(readApplicationCv(id, { channel: "mcp", ...admin })),
    }),
    {
      write: true,
      idempotent: true,
      encode: ({ id, bytes }) =>
        toolPdf(
          "administracion/postulaciones/" + encodeURIComponent(id) + "/cv",
          bytes,
        ),
    },
  ),
  adminTool(
    "admin_get_application_pdf",
    "Generar la ficha PDF de una postulación y su CV adjunto.",
    idInput,
    async ({ id }) => ({
      id,
      bytes: requireRecord(await createApplicationPdf(db(), id)),
    }),
    {
      encode: ({ id, bytes }) =>
        toolPdf(
          "administracion/postulaciones/" + encodeURIComponent(id) + "/informe",
          bytes,
        ),
    },
  ),
  adminTool(
    "admin_get_offer_applications_pdf",
    "Generar el PDF agrupado de las postulaciones de una oferta.",
    idInput,
    async ({ id }) => ({
      id,
      bytes: requireRecord(await createOfferApplicationsPdf(db(), id)),
    }),
    {
      encode: ({ id, bytes }) =>
        toolPdf(
          "administracion/ofertas/" +
            encodeURIComponent(id) +
            "/postulaciones/informe",
          bytes,
        ),
    },
  ),
  adminTool(
    "admin_dismiss_application",
    "Descartar o restaurar una postulación que pertenece a la oferta indicada.",
    dismissApplication,
    async ({ id, applicationId, dismissed }, admin) => {
      const result = requireRecord(
        auditMutation(
          db(),
          admin.username,
          dismissed ? "application.dismiss" : "application.restore",
          () => setApplicationDismissed(id, applicationId, dismissed),
        ),
      );
      if (result.changed)
        await revalidateLocalized([
          "/admin",
          "/admin/postulaciones",
          "/admin/ofertas/" + encodeURIComponent(id),
        ]);
      return result;
    },
    { write: true, idempotent: true },
  ),
  adminTool(
    "admin_review_application",
    "Marcar una postulación como revisada o deshacer la revisión. La revisión requiere descargar antes su CV con la misma credencial.",
    reviewApplication,
    async ({ id, reviewed }, admin) => {
      const result = setApplicationReview(
        id,
        { channel: "mcp", ...admin },
        reviewed,
      );
      if (result.status !== 200) throw new McpOperationError(t(result.error));
      if (result.changed)
        await revalidateLocalized([
          "/admin",
          "/admin/postulaciones",
          "/admin/ofertas",
        ]);
      return {
        reviewed: result.reviewed,
        reviewedAt: result.reviewedAt,
        changed: result.changed,
        canReview: result.canReview,
      };
    },
    { write: true, idempotent: true },
  ),
  adminTool(
    "admin_email_application",
    "Encolar el envío de la ficha y el CV al destinatario confirmado. Reutilizar requestId en los reintentos.",
    emailApplication,
    ({ id, to, requestId }, admin) => {
      const database = db();
      const result = auditMutation(
        database,
        admin.username,
        "application.email",
        () => queueApplicationEmailResult(database, id, { to, requestId }),
      );
      if (result.status === "missing")
        throw new McpOperationError(t("notFound"));
      if (result.status === "conflict")
        throw new McpOperationError(t("emailConflict"));
      return result;
    },
    { write: true, idempotent: true, openWorld: true },
  ),
];
