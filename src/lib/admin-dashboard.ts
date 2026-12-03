import type { DatabaseSync } from "node:sqlite";

const day = 86_400_000;
const buenosAiresOffset = 3 * 3_600_000;
const sqlTimestamp = (ms: number) =>
  new Date(ms).toISOString().slice(0, 19).replace("T", " ");

export function adminDashboard(
  db: DatabaseSync,
  days: 7 | 30 | 90,
  now = Date.now(),
) {
  const today = Math.floor((now - buenosAiresOffset) / day) * day;
  const end = today + day + buenosAiresOffset;
  const first = end - days * day;
  const start = sqlTimestamp(first),
    until = sqlTimestamp(end),
    previous = sqlTimestamp(first - days * day);
  const count = (sql: string) => Number(db.prepare(sql).get()?.n ?? 0);
  const periods = (table: "jobs" | "applications" | "proposals") => {
    const row = db
      .prepare(
        `SELECT count(*) FILTER (WHERE created_at >= ?) AS current,
      count(*) FILTER (WHERE created_at < ?) AS previous FROM ${table}
      WHERE created_at >= ? AND created_at < ?`,
      )
      .get(start, start, previous, until);
    return { current: Number(row?.current), previous: Number(row?.previous) };
  };
  const rows = db
    .prepare(
      `SELECT date(created_at,'-3 hours') AS date,count(*) AS n FROM applications
    WHERE created_at >= ? AND created_at < ? GROUP BY 1`,
    )
    .all(start, until);
  const totals = new Map(rows.map((row) => [String(row.date), Number(row.n)]));
  const daily = Array.from({ length: days }, (_, i) => {
    const date = sqlTimestamp(first - buenosAiresOffset + i * day).slice(0, 10);
    return { date, count: totals.get(date) ?? 0 };
  });
  const top = db
    .prepare(
      `SELECT job_key, coalesce(j.title, max(a.job_title)) AS title, count(*) AS n
    FROM applications a LEFT JOIN jobs j ON j.id=a.job_key WHERE a.created_at>=? AND a.created_at<?
    GROUP BY a.job_key ORDER BY n DESC,title,job_key LIMIT 5`,
    )
    .all(start, until)
    .map((row) => ({
      id: String(row.job_key),
      title: String(row.title),
      count: Number(row.n),
    }));
  return {
    jobs: periods("jobs"),
    applications: periods("applications"),
    proposals: periods("proposals"),
    daily,
    top,
    newApplications: count(
      "SELECT count(*) n FROM applications WHERE reviewed_at IS NULL AND dismissed_at IS NULL",
    ),
    pending: count("SELECT count(*) n FROM proposals WHERE status='pending'"),
    open: count("SELECT count(*) n FROM jobs WHERE status='open' AND publication='published'"),
    unverified: count("SELECT count(*) n FROM jobs WHERE status='unverified' AND publication!='archived'"),
  };
}
