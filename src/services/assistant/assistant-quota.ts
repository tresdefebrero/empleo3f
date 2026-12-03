import { windowMs, limit } from "@/constants/assistant/quota";

import { lte, sql } from "drizzle-orm";
import { assistantQueryTimes } from "@/lib/data/schema";
import type { Database } from "@/lib/data/database";

export function setupAssistantQuota(database: Database, now: number) {
  database.$client
    .exec(`CREATE TABLE IF NOT EXISTS assistant_query_times(visitor_id TEXT NOT NULL,asked_at INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS assistant_query_window ON assistant_query_times(visitor_id,asked_at);
    CREATE INDEX IF NOT EXISTS assistant_query_expiry ON assistant_query_times(asked_at);`);
  database
    .delete(assistantQueryTimes)
    .where(lte(assistantQueryTimes.asked_at, now - windowMs))
    .run();
}

export function quotaStatus(database: Database, id: string, now = Date.now()) {
  const window = database.get(
    sql`SELECT COUNT(*) AS n,MIN(asked_at) AS oldest FROM assistant_query_times WHERE visitor_id=${id} AND asked_at>${now - windowMs}`,
  )!;
  const retryAfterMs =
    Number(window.n) >= limit
      ? Math.max(0, Number(window.oldest) + windowMs - now)
      : 0;
  return { handoff: retryAfterMs > 0, retryAfterMs };
}

export function reserveQuestion(
  database: Database,
  id: string,
  now = Date.now(),
) {
  // A single SQLite write statement serializes reservations across workers and tabs.
  const result =
    database.run(sql`INSERT INTO assistant_query_times(visitor_id,asked_at)
    SELECT token_hash,${now} FROM assistant_visitors WHERE token_hash=${id} AND expires>${now}
    AND (SELECT COUNT(*) FROM assistant_query_times WHERE visitor_id=${id} AND asked_at>${now - windowMs})<${limit}`);
  return result.changes > 0;
}
