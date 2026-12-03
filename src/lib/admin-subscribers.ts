import {
  sqlOrder,
  tableSort,
  subscriberSortColumns,
  type SortQuery,
} from "./admin-sort";
import type { DatabaseSync } from "node:sqlite";
import { setupMail } from "../services/subscriptions";

const pageSize = 25;
function sectors(value: unknown): string[] {
  const result: unknown = JSON.parse(String(value ?? "[]"));
  return Array.isArray(result)
    ? result.filter((s): s is string => typeof s === "string")
    : [];
}

export function listAdminSubscribers(
  database: DatabaseSync,
  query: string,
  filter: string,
  requestedPage: number,
  sortQuery: SortQuery = {},
) {
  setupMail(database);
  const terms: string[] = [];
  const args: string[] = [];
  if (query.trim()) {
    terms.push("instr(lower(s.email), lower(?)) > 0");
    args.push(query.trim());
  }
  if (filter === "verificadas") terms.push("s.verified=1");
  if (filter === "pendientes") terms.push("s.verified=0");
  if (filter === "cambios")
    terms.push("s.verified=1 AND s.confirmation IS NOT NULL");
  const where = terms.length ? " WHERE " + terms.join(" AND ") : "";
  const total = Number(
    database
      .prepare("SELECT COUNT(*) AS n FROM subscribers s" + where)
      .get(...args)?.n ?? 0,
  );
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.max(
    1,
    Math.min(Number.isSafeInteger(requestedPage) ? requestedPage : 1, pages),
  );
  const records = database
    .prepare(
      `SELECT s.id,s.email,s.verified,s.requested_at,s.confirmation IS NOT NULL AS awaiting,
    p.active,p.pending FROM subscribers s LEFT JOIN subscriber_preferences p ON p.subscriber=s.id` +
        where +
        ` ORDER BY ${sqlOrder(subscriberSortColumns, tableSort(sortQuery, subscriberSortColumns, "correo"), "s.id")} LIMIT ? OFFSET ?`,
    )
    .all(...args, pageSize, (page - 1) * pageSize);
  const rows = records.map((row) => ({
    id: Number(row.id),
    email: String(row.email),
    verified: Boolean(row.verified),
    requestedAt: Number(row.requested_at),
    active: row.verified ? sectors(row.active) : null,
    pending: row.awaiting ? sectors(row.pending) : null,
  }));
  return { rows, total, page, pages };
}
