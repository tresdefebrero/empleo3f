import { auditPageSize } from "@/constants/pagination";
import { historyColumns, auditActions } from "@/constants/admin/history";

export {
  historyColumns,
  auditActions,
  entityNames,
} from "@/constants/admin/history";
import {
  and,
  count,
  countDistinct,
  eq,
  inArray,
  max,
  min,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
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
  if (filter) terms.push(eq(adminChanges.action, filter));
  const text = query.trim();
  if (text) {
    const matchingRecords = database
      .select({ group: adminChanges.group_id })
      .from(adminChanges)
      .where(sql`instr(lower(${adminChanges.entity_id}), lower(${text})) > 0`);
    terms.push(
      or(
        sql`instr(lower(${adminChanges.actor}), lower(${text})) > 0`,
        inArray(adminChanges.group_id, matchingRecords),
      )!,
    );
  }
  const where = and(...terms);
  const { n: total } = database
    .select({ n: countDistinct(adminChanges.group_id) })
    .from(adminChanges)
    .where(where)
    .get()!;
  const bounds = pageBounds(total, requested);
  const rows = database
    .select({
      group_id: adminChanges.group_id,
      fecha: min(adminChanges.occurred_at).as("fecha"),
      actor: min(adminChanges.actor).as("actor"),
      action: min(adminChanges.action).as("action"),
      affected: count().as("affected"),
      last_id: max(adminChanges.id).as("last_id"),
    })
    .from(adminChanges)
    .where(where)
    .groupBy(adminChanges.group_id)
    .orderBy(sql.raw(sqlOrder(historyColumns, sort, "last_id DESC")))
    .limit(auditPageSize)
    .offset(bounds.offset)
    .all();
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
  const summary = database
    .select({
      n: count(),
      actor: min(adminChanges.actor),
      action: min(adminChanges.action),
      fecha: min(adminChanges.occurred_at),
    })
    .from(adminChanges)
    .where(eq(adminChanges.group_id, group))
    .get()!;
  if (!summary.n) return null;
  const bounds = pageBounds(summary.n, requested);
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
