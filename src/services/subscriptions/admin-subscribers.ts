import type { Database } from "@/types/database/connection";
import type { SortQuery } from "@/types/tables/sort";
import { subscriberPageSize } from "@/constants/pagination";
import { subscriberSortColumns } from "@/constants/admin/sort";

import { and, count, eq, isNotNull, sql, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import { subscriberPreferences } from "@/services/subscriptions/schema/preferences";
import { subscribers } from "@/services/subscriptions/schema/subscriber";
import { sqlOrder, tableSort } from "@/lib/admin/admin-sort";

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
  const subscriber = alias(subscribers, "s");
  const preferences = alias(subscriberPreferences, "p");
  const terms: SQL[] = [];
  if (query.trim())
    terms.push(
      sql`instr(lower(${subscriber.email}), lower(${query.trim()})) > 0`,
    );
  if (filter === "verificadas" || filter === "cambios")
    terms.push(eq(subscriber.verified, 1));
  if (filter === "pendientes") terms.push(eq(subscriber.verified, 0));
  if (filter === "cambios") terms.push(isNotNull(subscriber.confirmation));
  const where = and(...terms);
  const { n: total } = database
    .select({ n: count() })
    .from(subscriber)
    .where(where)
    .get()!;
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
  const records = database
    .select({
      id: subscriber.id,
      email: subscriber.email,
      verified: subscriber.verified,
      requestedAt: subscriber.requested_at,
      awaiting: isNotNull(subscriber.confirmation),
      active: preferences.active,
      pending: preferences.pending,
    })
    .from(subscriber)
    .leftJoin(preferences, eq(preferences.subscriber, subscriber.id))
    .where(where)
    .orderBy(sql.raw(order))
    .limit(subscriberPageSize)
    .offset((page - 1) * subscriberPageSize)
    .all();
  const rows = records.map((row) => ({
    id: row.id,
    email: row.email,
    verified: Boolean(row.verified),
    requestedAt: row.requestedAt,
    active: row.verified ? sectors(row.active) : null,
    pending: row.awaiting ? sectors(row.pending) : null,
  }));
  return { rows, total, page, pages };
}
