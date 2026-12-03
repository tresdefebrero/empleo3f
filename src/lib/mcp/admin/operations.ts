import { z } from "zod";
import { auditMutation } from "@/lib/admin/admin-audit";
import { adminDashboard } from "@/lib/admin/admin-dashboard";
import { listAdminSubscribers } from "@/lib/admin/admin-subscribers";
import { historyDetail, historyList } from "@/lib/admin/audit-history";
import { db } from "@/lib/data/db";
import { revalidateLocalized } from "@/lib/navigation/revalidate-localized";
import {
  readNewsletterFrequency,
  setNewsletterFrequency,
  setupMail,
} from "@/services/subscriptions/subscriptions";
import { confirmRecord, idInput, page, search } from "@/schemas/mcp/admin";
import { requireRecord } from "../admin-results";
import { adminTool } from "../admin-tool";
import { listMcpTokens, revokeMcpToken } from "../mcp-tokens";

const noInput = z.object({}).strict();

export const operationTools = [
  adminTool(
    "admin_get_dashboard",
    "Consultar el resumen de actividad para 7, 30 o 90 días.",
    z
      .object({
        days: z.union([z.literal(7), z.literal(30), z.literal(90)]).default(30),
      })
      .strict(),
    ({ days }) => adminDashboard(db(), days),
  ),
  adminTool(
    "admin_list_subscriptions",
    "Consultar suscripciones y sus preferencias activas o pendientes.",
    z
      .object({
        page,
        query: search,
        status: z.enum(["verificadas", "pendientes", "cambios"]).optional(),
      })
      .strict(),
    ({ query, status, page }) =>
      listAdminSubscribers(db(), query, status ?? "", page),
  ),
  adminTool(
    "admin_get_newsletter_frequency",
    "Consultar si el boletín se envía a diario o por semana.",
    noInput,
    () => {
      const database = db();
      setupMail(database);
      return { frequency: readNewsletterFrequency(database) };
    },
  ),
  adminTool(
    "admin_set_newsletter_frequency",
    "Cambiar la frecuencia general de las alertas verificadas.",
    z.object({ frequency: z.enum(["daily", "weekly"]) }).strict(),
    async ({ frequency }, admin) => {
      const database = db();
      setupMail(database);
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
    z
      .object({
        page,
        query: search,
        action: z.string().trim().max(100).default(""),
      })
      .strict(),
    ({ query, action, page }) =>
      historyList(db(), action, query, page, { orden: "fecha", dir: "desc" }),
  ),
  adminTool(
    "admin_get_audit_entry",
    "Consultar el detalle de una operación del historial y sus registros afectados.",
    idInput.extend({ page }),
    ({ id, page }) => requireRecord(historyDetail(db(), id, page)),
  ),
  adminTool(
    "admin_list_mcp_credentials",
    "Listar las credenciales MCP de la cuenta autenticada con sus permisos y vigencia.",
    noInput,
    (_, admin) => listMcpTokens(admin.username),
  ),
  adminTool(
    "admin_revoke_mcp_credential",
    "Revocar una credencial de la cuenta autenticada con confirmación expresa.",
    confirmRecord,
    async ({ id }, admin) => {
      const revoked = revokeMcpToken(admin.username, id);
      if (revoked) await revalidateLocalized(["/admin/perfil"]);
      return { id, revoked };
    },
    { write: true, destructive: true, idempotent: true },
  ),
];
