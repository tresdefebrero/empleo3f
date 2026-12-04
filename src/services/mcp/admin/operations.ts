import { auditMutation } from "@/services/audit/admin-audit";
import { adminDashboard } from "@/services/admin/dashboard";
import { listAdminSubscribers } from "@/services/subscriptions/admin-subscribers";
import { historyDetail, historyList } from "@/services/audit/audit-history";
import { db } from "@/database/connection";
import { historyColumns } from "@/constants/admin/history";
import { revalidateLocalized } from "@/lib/cache/revalidate-localized";
import { readNewsletterFrequency, setNewsletterFrequency } from "@/services/subscriptions/schedule";
import { dashboardRange } from "@/schemas/mcp/dashboard/range";
import { auditEntry } from "@/schemas/mcp/history/entry";
import { auditHistoryQuery } from "@/schemas/mcp/history/query";
import { confirmRecord } from "@/schemas/mcp/shared/confirm-record";
import { noInput } from "@/schemas/mcp/shared/no-input";
import { newsletterFrequencyChange } from "@/schemas/mcp/subscriptions/frequency";
import { subscriptionList } from "@/schemas/mcp/subscriptions/list";
import { tableSort } from "@/utils/tables/sort";
import { requireRecord } from "../admin-results";
import { adminTool } from "../admin-tool";
import { listMcpTokens, revokeMcpToken } from "@/services/mcp/credentials";

export const operationTools = [
  adminTool(
    "admin_get_dashboard",
    "Consultar el resumen de actividad para 7, 30 o 90 días.",
    dashboardRange,
    ({ days }) => adminDashboard(db(), days),
  ),
  adminTool(
    "admin_list_subscriptions",
    "Consultar suscripciones y sus preferencias activas o pendientes.",
    subscriptionList,
    ({ query, status, page, orden, dir }) =>
      listAdminSubscribers(db(), query, status ?? "", page, { orden, dir }),
  ),
  adminTool(
    "admin_get_newsletter_frequency",
    "Consultar si el boletín se envía a diario o por semana.",
    noInput,
    () => ({ frequency: readNewsletterFrequency(db()) }),
  ),
  adminTool(
    "admin_set_newsletter_frequency",
    "Cambiar la frecuencia general de las alertas verificadas.",
    newsletterFrequencyChange,
    async ({ frequency }, admin) => {
      const database = db();
      const changed = auditMutation(
        database,
        admin.username,
        "newsletter.frequency",
        () => setNewsletterFrequency(database, frequency),
      );
      if (changed) await revalidateLocalized(["/admin/suscripciones"]);
      return { frequency, changed };
    },
    { write: true, idempotent: true },
  ),
  adminTool(
    "admin_list_audit_history",
    "Buscar operaciones del historial por acción, registro o cuenta.",
    auditHistoryQuery,
    ({ query, action, page, orden, dir }) =>
      historyList(
        db(),
        action,
        query,
        page,
        tableSort({ orden, dir }, historyColumns, "fecha", "desc"),
      ),
  ),
  adminTool(
    "admin_get_audit_entry",
    "Consultar el detalle de una operación del historial y sus registros afectados.",
    auditEntry,
    ({ id, page }) => requireRecord(historyDetail(db(), id, page)),
  ),
  adminTool(
    "admin_list_mcp_credentials",
    "Listar las credenciales MCP de la cuenta autenticada con sus permisos y vigencia.",
    noInput,
    (_, admin) => listMcpTokens(admin),
  ),
  adminTool(
    "admin_revoke_mcp_credential",
    "Revocar una credencial de la cuenta autenticada con confirmación expresa.",
    confirmRecord,
    async ({ id }, admin) => {
      const revoked = revokeMcpToken(admin, id);
      if (revoked) await revalidateLocalized(["/admin/perfil"]);
      return { id, revoked };
    },
    { write: true, destructive: true, idempotent: true },
  ),
];
