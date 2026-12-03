import { auditPageSize } from "@/constants/pagination";
import { historyColumns, auditActions } from "@/constants/admin/history";

export {
  historyColumns,
  auditActions,
  entityNames,
} from "@/constants/admin/history";
import { eq, sql, type SQL } from "drizzle-orm";
import { adminChanges } from "@/lib/data/schema";
import type { Database } from "@/lib/data/database";
import { setupAudit } from "./admin-audit";
import { sqlOrder, type TableSort } from "./admin-sort";

function pageBounds(total: number, requested: number) {
  const pages = Math.max(1, Math.ceil(total / auditPageSize));
  const page = Math.min(
    pages,
    Math.max(1, Number.isSafeInteger(requested) ? requested : 1),
  );
  return { total, page, pages, offset: (page - 1) * auditPageSize };
}

export const actionName = (key: string) => auditActions[key] ?? key;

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
    LIMIT ${auditPageSize} OFFSET ${bounds.offset}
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
    .limit(auditPageSize)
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
