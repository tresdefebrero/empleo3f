import type { Database } from "@/types/database/connection";
import { buenosAiresOffset, dayMs, hourMs } from "@/constants/time";

import { and, count, desc, eq, gte, isNull, lt, ne, sql } from "drizzle-orm";
import { applications } from "@/database/schema/applications/application";
import { jobs } from "@/database/schema/offers/offer";
import { proposals } from "@/database/schema/proposals/proposal";

import { formatIsoUtcDate } from "@/utils/date/date-only";
import { formatSqliteTimestamp } from "@/utils/date/sqlite";

const localDayOffset = `${-buenosAiresOffset / hourMs} hours`;

export function adminDashboard(
  db: Database,
  days: 7 | 30 | 90,
  now = Date.now(),
  publishedOffersOnly = false,
) {
  const today = Math.floor((now - buenosAiresOffset) / dayMs) * dayMs;
  const end = today + dayMs + buenosAiresOffset;
  const first = end - days * dayMs;
  const start = formatSqliteTimestamp(first),
    until = formatSqliteTimestamp(end),
    previous = formatSqliteTimestamp(first - days * dayMs);
  const periods = (
    table: typeof jobs | typeof applications | typeof proposals,
  ) => {
    const created = table.created_at;
    return db
      .select({
        current:
          sql<number>`count(*) FILTER (WHERE ${created} >= ${start})`.mapWith(
            Number,
          ),
        previous:
          sql<number>`count(*) FILTER (WHERE ${created} < ${start})`.mapWith(
            Number,
          ),
      })
      .from(table)
      .where(and(gte(created, previous), lt(created, until)))
      .get()!;
  };
  const withinPeriod = and(
    gte(applications.created_at, start),
    lt(applications.created_at, until),
  );
  const date = sql<string>`date(${applications.created_at}, ${localDayOffset})`;
  const rows = db
    .select({ date, n: count() })
    .from(applications)
    .where(withinPeriod)
    .groupBy(date)
    .all();
  const totals = new Map(rows.map((row) => [row.date, row.n]));
  const daily = Array.from({ length: days }, (_, i) => {
    const date = formatIsoUtcDate(first - buenosAiresOffset + i * dayMs);
    return { date, count: totals.get(date) ?? 0 };
  });
  const title =
    sql<string>`coalesce(${jobs.title}, max(${applications.job_title}))`.as(
      "title",
    );
  const applicationCount = count().as("total");
  const top = db
    .select({ id: applications.job_key, title, count: applicationCount })
    .from(applications)
    .leftJoin(jobs, eq(jobs.id, applications.job_key))
    .where(and(withinPeriod, publishedOffersOnly ? eq(jobs.publication, "published") : undefined))
    .groupBy(applications.job_key)
    .orderBy(desc(applicationCount), title, applications.job_key)
    .limit(5)
    .all();
  return {
    jobs: periods(jobs),
    applications: periods(applications),
    proposals: periods(proposals),
    daily,
    top,
    newApplications: db
      .select({ n: count() })
      .from(applications)
      .where(
        and(
          isNull(applications.reviewed_at),
          isNull(applications.dismissed_at),
        ),
      )
      .get()!.n,
    pending: db
      .select({ n: count() })
      .from(proposals)
      .where(eq(proposals.status, "pending"))
      .get()!.n,
    open: db
      .select({ n: count() })
      .from(jobs)
      .where(and(eq(jobs.status, "open"), eq(jobs.publication, "published")))
      .get()!.n,
    unverified: db
      .select({ n: count() })
      .from(jobs)
      .where(
        and(eq(jobs.status, "unverified"), publishedOffersOnly ? eq(jobs.publication, "published") : ne(jobs.publication, "archived")),
      )
      .get()!.n,
  };
}
