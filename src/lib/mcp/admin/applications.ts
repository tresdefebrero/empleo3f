import {
  and,
  asc,
  count,
  desc,
  eq,
  isNotNull,
  isNull,
  or,
  sql,
} from "drizzle-orm";
import { adminApplicationPageSize } from "@/constants/pagination";
import { apiTranslator } from "@/i18n/messages";
import { auditMutation } from "@/lib/admin/admin-audit";
import {
  applicationDetail,
  readApplicationCv,
  setApplicationReview,
} from "@/lib/applications/application-inspection";
import {
  db,
  listJobApplications,
  setApplicationDismissed,
} from "@/lib/data/db";
import { applications } from "@/lib/data/schema";
import { revalidateLocalized } from "@/lib/navigation/revalidate-localized";
import {
  createApplicationPdf,
  createOfferApplicationsPdf,
} from "@/services/applications/application-pdf";
import {
  queueApplicationEmailResult,
  setupApplicationEmail,
} from "@/services/applications/application-email";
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
    ({ query, page: requestedPage, offerId, status }) => {
      const database = db();
      const filter = and(
        offerId ? eq(applications.job_key, offerId) : undefined,
        status === "new"
          ? and(
              isNull(applications.reviewed_at),
              isNull(applications.dismissed_at),
            )
          : status === "reviewed"
            ? and(
                isNotNull(applications.reviewed_at),
                isNull(applications.dismissed_at),
              )
            : status === "dismissed"
              ? isNotNull(applications.dismissed_at)
              : undefined,
        query
          ? or(
              sql`instr(lower(${applications.name}), lower(${query})) > 0`,
              sql`instr(lower(${applications.email}), lower(${query})) > 0`,
            )
          : undefined,
      );
      const total =
        database
          .select({ total: count() })
          .from(applications)
          .where(filter)
          .get()?.total ?? 0;
      const pages = Math.max(1, Math.ceil(total / adminApplicationPageSize));
      const page = Math.min(requestedPage, pages);
      const rows = database
        .select({
          id: applications.id,
          offerId: applications.job_key,
          title: applications.job_title,
          name: applications.name,
          email: applications.email,
          phone: applications.phone,
          createdAt: applications.created_at,
          reviewedAt: applications.reviewed_at,
          dismissedAt: applications.dismissed_at,
        })
        .from(applications)
        .where(filter)
        .orderBy(desc(applications.created_at), asc(applications.id))
        .limit(adminApplicationPageSize)
        .offset((page - 1) * adminApplicationPageSize)
        .all();
      return { total, page, pages, rows };
    },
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
    "Leer el detalle de una postulación. full incluye todas las respuestas.",
    applicationDetailInput,
    ({ id, full }, admin) =>
      requireRecord(applicationDetail(id, { channel: "mcp", ...admin }, full)),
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
      setupApplicationEmail(database);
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
