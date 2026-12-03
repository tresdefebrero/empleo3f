import { eq, sql, type SQL } from "drizzle-orm";
import { adminChanges } from "./schema";
import type { Database } from "./database";
import { setupAudit } from "./admin-audit";
import { sqlOrder, type TableSort } from "./admin-sort";

export const historyColumns = {
  fecha: "fecha",
  usuario: "actor COLLATE NOCASE",
  accion: "action",
  filas: "affected",
};
const pageSize = 25;
function pageBounds(total: number, requested: number) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(
    pages,
    Math.max(1, Number.isSafeInteger(requested) ? requested : 1),
  );
  return { total, page, pages, offset: (page - 1) * pageSize };
}
export const auditActions: Record<string, string> = {
  "mcp.create": "Crear credencial MCP",
  "mcp.revoke": "Revocar credencial MCP",
  "job.create": "Crear oferta",
  "job.update": "Editar oferta",
  "job.publish": "Publicar oferta",
  "job.unpublish": "Retirar publicación",
  "job.archive": "Archivar oferta",
  "job.restore": "Restaurar oferta",
  "job.delete": "Eliminar oferta",
  "batch.offers.publish": "Publicar ofertas",
  "batch.offers.unpublish": "Retirar publicaciones",
  "batch.offers.archive": "Archivar ofertas",
  "batch.offers.restore": "Restaurar ofertas",
  "batch.offers.open": "Abrir convocatorias",
  "batch.offers.close": "Cerrar convocatorias",
  "batch.offers.unverified": "Marcar convocatorias sin verificar",
  "batch.proposals.approve": "Aprobar propuestas",
  "batch.proposals.reject": "Rechazar propuestas",
  "application.unreview": "Anular revisión de postulación",
  "application.review": "Marcar postulación como revisada",
  "application.dismiss": "Descartar postulación",
  "application.restore": "Restaurar postulación",
  "application.email": "Enviar postulación por correo",
  "proposal.approve": "Aprobar propuesta",
  "proposal.reject": "Rechazar propuesta",
  "newsletter.frequency": "Cambiar frecuencia del boletín",
};
export const actionName = (key: string) => auditActions[key] ?? key;
export const entityNames: Record<string, string> = {
  mcp: "Credencial MCP",
  session: "Sesión",
  section: "Sección",
  offer: "Oferta",
  job: "Oferta",
  publication: "Evento de publicación",
  application: "Postulación",
  proposal: "Propuesta",
  application_email: "Envío de correo",
  newsletter: "Boletín",
};
export function auditDate(value: string) {
  const utc = value.includes("T") ? value : value.replace(" ", "T") + "Z";
  return new Date(utc).toLocaleString("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
    dateStyle: "short",
    timeStyle: "medium",
  });
}
export function historyList(
  database: Database,
  filter: string,
  query: string,
  requested: number,
  sort: TableSort,
) {
  setupAudit(database);
  const actions = database
    .selectDistinct({ action: adminChanges.action })
    .from(adminChanges)
    .orderBy(adminChanges.action)
    .all()
    .map((row) => String(row.action));
  const terms: SQL[] = [];
  if (filter) terms.push(sql`a.action=${filter}`);
  const text = query.trim();
  if (text) {
    terms.push(sql`(instr(lower(a.actor),lower(${text}))>0 OR a.group_id IN (
      SELECT group_id FROM admin_changes WHERE instr(lower(entity_id),lower(${text}))>0
    ))`);
  }
  const where = terms.length
    ? sql`WHERE ${sql.join(terms, sql` AND `)}`
    : sql.empty();
  const total = Number(
    database.get(
      sql`SELECT COUNT(DISTINCT a.group_id) AS n FROM admin_changes a ${where}`,
    )?.n,
  );
  const bounds = pageBounds(total, requested);
  const rows = database.all(sql`
    SELECT a.group_id,MIN(a.occurred_at) AS fecha,MIN(a.actor) AS actor,MIN(a.action) AS action,
      COUNT(*) AS affected, MAX(a.id) AS last_id
    FROM admin_changes a ${where}
    GROUP BY a.group_id ORDER BY ${sql.raw(sqlOrder(historyColumns, sort, "last_id DESC"))}
    LIMIT ${pageSize} OFFSET ${bounds.offset}
  `);
  return {
    actions,
    ...bounds,
    rows: rows.map((r) => ({
      id: String(r.group_id),
      fecha: String(r.fecha),
      actor: String(r.actor),
      action: String(r.action),
      affected: Number(r.affected),
    })),
  };
}
export function historyDetail(
  database: Database,
  group: string,
  requested: number,
) {
  setupAudit(database);
  const summary = database.get(
    sql`SELECT COUNT(*) n, MIN(actor) actor, MIN(action) action,MIN(occurred_at) fecha FROM admin_changes WHERE group_id=${group}`,
  )!;
  if (!summary.n) return null;
  const bounds = pageBounds(Number(summary.n), requested);
  const rows = database
    .select({
      id: adminChanges.id,
      entity_type: adminChanges.entity_type,
      entity_id: adminChanges.entity_id,
      before_json: adminChanges.before_json,
      after_json: adminChanges.after_json,
    })
    .from(adminChanges)
    .where(eq(adminChanges.group_id, group))
    .orderBy(adminChanges.id)
    .limit(pageSize)
    .offset(bounds.offset)
    .all();
  const parse = (value: unknown): Record<string, unknown> | null =>
    value == null ? null : JSON.parse(String(value));
  return {
    ...bounds,
    actor: String(summary.actor),
    action: String(summary.action),
    fecha: String(summary.fecha),
    rows: rows.map((row) => ({
      id: Number(row.id),
      entity: String(row.entity_type),
      record: String(row.entity_id),
      before: parse(row.before_json),
      after: parse(row.after_json),
    })),
  };
}
