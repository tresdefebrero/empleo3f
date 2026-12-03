import { windowMs, limit } from "@/constants/assistant/quota";

import { and, count, eq, gt, lte, min, sql } from "drizzle-orm";
import { assistantQueryTimes, assistantVisitors } from "@/lib/data/schema";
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

function recentQuestions(id: string, now: number) {
  return and(
    eq(assistantQueryTimes.visitor_id, id),
    gt(assistantQueryTimes.asked_at, now - windowMs),
  );
}

export function quotaStatus(database: Database, id: string, now = Date.now()) {
  const window = database
    .select({ n: count(), oldest: min(assistantQueryTimes.asked_at) })
    .from(assistantQueryTimes)
    .where(recentQuestions(id, now))
    .get()!;
  const retryAfterMs =
    window.n >= limit ? Math.max(0, Number(window.oldest) + windowMs - now) : 0;
  return { handoff: retryAfterMs > 0, retryAfterMs };
}

export function reserveQuestion(
  database: Database,
  id: string,
  now = Date.now(),
) {
  // A single SQLite write statement serializes reservations across workers and tabs.
  const used = database
    .select({ n: count() })
    .from(assistantQueryTimes)
    .where(recentQuestions(id, now));
  const result = database
    .insert(assistantQueryTimes)
    .select(
      database
        .select({
          visitor_id: assistantVisitors.token_hash,
          asked_at: sql<number>`${now}`.as("asked_at"),
        })
        .from(assistantVisitors)
        .where(
          and(
            eq(assistantVisitors.token_hash, id),
            gt(assistantVisitors.expires, now),
            sql`(${used}) < ${limit}`,
          ),
        ),
    )
    .run();
  return result.changes > 0;
}
