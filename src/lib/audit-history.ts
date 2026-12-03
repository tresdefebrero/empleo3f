import type { DatabaseSync } from "node:sqlite";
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
  "session.login": "Iniciar sesión",
  "session.login_failed": "Intento de ingreso fallido",
  "session.logout": "Cerrar sesión",
  "navigation.open": "Abrir sección",
  "search.run": "Buscar en el panel",
  "applications.open": "Consultar postulaciones",
  "offer.pdf_download": "Descargar postulaciones en PDF",
  "application.cv_download": "Descargar CV",
  "application.pdf_download": "Descargar postulación en PDF",
  "application.link_copy": "Copiar enlace de postulación",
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
  database: DatabaseSync,
  filter: string,
  query: string,
  requested: number,
  sort: TableSort,
) {
  setupAudit(database);
  const actions = database
    .prepare("SELECT DISTINCT action FROM admin_audit ORDER BY action")
    .all()
    .map((row) => String(row.action));
  const where: string[] = [];
  const params: string[] = [];
  if (filter) {
    where.push("a.action=?");
    params.push(filter);
  }
  if (query.trim()) {
    where.push(
      "(instr(lower(a.actor),lower(?))>0 OR a.group_id IN (SELECT group_id FROM admin_audit WHERE instr(lower(entity_id),lower(?))>0))",
    );
    params.push(query.trim(), query.trim());
  }
  const clause = where.length ? " WHERE " + where.join(" AND ") : "";
  const total = Number(
    database
      .prepare(
        "SELECT COUNT(DISTINCT a.group_id) AS n FROM admin_audit a" + clause,
      )
      .get(...params)?.n,
  );
  const bounds = pageBounds(total, requested);
  const rows = database
    .prepare(
      `SELECT a.group_id,MIN(a.occurred_at) AS fecha,MIN(a.actor) AS actor,MIN(a.action) AS action,
    SUM(CASE WHEN a.before_json IS NOT a.after_json THEN 1 ELSE 0 END) AS affected, MAX(a.id) AS last_id
    FROM admin_audit a ${clause} GROUP BY a.group_id ORDER BY ${sqlOrder(historyColumns, sort, "last_id DESC")} LIMIT ? OFFSET ?`,
    )
    .all(...params, pageSize, bounds.offset);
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
  database: DatabaseSync,
  group: string,
  requested: number,
) {
  setupAudit(database);
  const summary = database
    .prepare(
      "SELECT COUNT(*) n, MIN(actor) actor, MIN(action) action,MIN(occurred_at) fecha FROM admin_audit WHERE group_id=?",
    )
    .get(group)!;
  if (!summary.n) return null;
  const bounds = pageBounds(Number(summary.n), requested);
  const rows = database
    .prepare(
      "SELECT id, entity_type, entity_id, before_json, after_json FROM admin_audit WHERE group_id=? ORDER BY id LIMIT ? OFFSET ?",
    )
    .all(group, pageSize, bounds.offset);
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
