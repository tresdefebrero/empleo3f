import { buenosAiresOffset, dayMs } from "@/constants/time";

import { and, count, eq, isNull, ne, sql } from "drizzle-orm";
import { applications, jobs, proposals } from "@/lib/data/schema";
import type { Database } from "@/lib/data/database";

const sqlTimestamp = (ms: number) =>
  new Date(ms).toISOString().slice(0, 19).replace("T", " ");

export function adminDashboard(
  db: Database,
  days: 7 | 30 | 90,
  now = Date.now(),
) {
  const today = Math.floor((now - buenosAiresOffset) / dayMs) * dayMs;
  const end = today + dayMs + buenosAiresOffset;
  const first = end - days * dayMs;
  const start = sqlTimestamp(first),
    until = sqlTimestamp(end),
    previous = sqlTimestamp(first - days * dayMs);
  const periods = (
    table: typeof jobs | typeof applications | typeof proposals,
  ) => {
    const row =
      db.get(sql`SELECT count(*) FILTER (WHERE created_at >= ${start}) AS current,
      count(*) FILTER (WHERE created_at < ${start}) AS previous FROM ${table}
      WHERE created_at >= ${previous} AND created_at < ${until}`);
    return { current: Number(row?.current), previous: Number(row?.previous) };
  };
  const rows =
    db.all(sql`SELECT date(created_at,'-3 hours') AS date,count(*) AS n FROM applications
    WHERE created_at >= ${start} AND created_at < ${until} GROUP BY 1`);
  const totals = new Map(rows.map((row) => [String(row.date), Number(row.n)]));
  const daily = Array.from({ length: days }, (_, i) => {
    const date = sqlTimestamp(first - buenosAiresOffset + i * dayMs).slice(
      0,
      10,
    );
    return { date, count: totals.get(date) ?? 0 };
  });
  const top = db
    .all(
      sql`SELECT job_key, coalesce(j.title, max(a.job_title)) AS title, count(*) AS n
    FROM applications a LEFT JOIN jobs j ON j.id=a.job_key WHERE a.created_at>=${start} AND a.created_at<${until}
    GROUP BY a.job_key ORDER BY n DESC,title,job_key LIMIT 5`,
    )
    .map((row) => ({
      id: String(row.job_key),
      title: String(row.title),
      count: Number(row.n),
    }));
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
        and(eq(jobs.status, "unverified"), ne(jobs.publication, "archived")),
      )
      .get()!.n,
  };
}
