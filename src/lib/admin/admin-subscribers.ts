import { subscriberPageSize } from "@/constants/pagination";
import { subscriberSortColumns } from "@/constants/admin/sort";

import { sql, type SQL } from "drizzle-orm";
import { sqlOrder, tableSort, type SortQuery } from "./admin-sort";
import type { Database } from "@/lib/data/database";
import { setupMail } from "@/services/subscriptions/subscriptions";

function sectors(value: unknown): string[] {
  const result: unknown = JSON.parse(String(value ?? "[]"));
  return Array.isArray(result)
    ? result.filter((s): s is string => typeof s === "string")
    : [];
}

export function listAdminSubscribers(
  database: Database,
  query: string,
  filter: string,
  requestedPage: number,
  sortQuery: SortQuery = {},
) {
  setupMail(database);
  const terms: SQL[] = [];
  if (query.trim())
    terms.push(sql`instr(lower(s.email), lower(${query.trim()})) > 0`);
  if (filter === "verificadas") terms.push(sql`s.verified=1`);
  if (filter === "pendientes") terms.push(sql`s.verified=0`);
  if (filter === "cambios")
    terms.push(sql`s.verified=1 AND s.confirmation IS NOT NULL`);
  const where = terms.length
    ? sql`WHERE ${sql.join(terms, sql` AND `)}`
    : sql.empty();
  const total = Number(
    database.get(sql`SELECT COUNT(*) AS n FROM subscribers s ${where}`)?.n ?? 0,
  );
  const pages = Math.max(1, Math.ceil(total / subscriberPageSize));
  const page = Math.max(
    1,
    Math.min(Number.isSafeInteger(requestedPage) ? requestedPage : 1, pages),
  );
  const order = sqlOrder(
    subscriberSortColumns,
    tableSort(sortQuery, subscriberSortColumns, "correo"),
    "s.id",
  );
  const records = database.all(sql`
    SELECT s.id,s.email,s.verified,s.requested_at,s.confirmation IS NOT NULL AS awaiting,
      p.active,p.pending
    FROM subscribers s LEFT JOIN subscriber_preferences p ON p.subscriber=s.id
    ${where} ORDER BY ${sql.raw(order)} LIMIT ${subscriberPageSize} OFFSET ${(page - 1) * subscriberPageSize}
  `);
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
