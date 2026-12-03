import type { DatabaseSync } from "node:sqlite";

const windowMs = 60_000;
const limit = 3;
export function setupAssistantQuota(database: DatabaseSync, now: number) {
  database.exec(`CREATE TABLE IF NOT EXISTS assistant_query_times(visitor_id TEXT NOT NULL,asked_at INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS assistant_query_window ON assistant_query_times(visitor_id,asked_at);
    CREATE INDEX IF NOT EXISTS assistant_query_expiry ON assistant_query_times(asked_at);`);
  database
    .prepare("DELETE FROM assistant_query_times WHERE asked_at<=?")
    .run(now - windowMs);
}

export function quotaStatus(
  database: DatabaseSync,
  id: string,
  now = Date.now(),
) {
  const window = database
    .prepare(
      "SELECT COUNT(*) AS n,MIN(asked_at) AS oldest FROM assistant_query_times WHERE visitor_id=? AND asked_at>?",
    )
    .get(id, now - windowMs)!;
  const retryAfterMs =
    Number(window.n) >= limit
      ? Math.max(0, Number(window.oldest) + windowMs - now)
      : 0;
  return { handoff: retryAfterMs > 0, retryAfterMs };
}

export function reserveQuestion(
  database: DatabaseSync,
  id: string,
  now = Date.now(),
) {
  // A single SQLite write statement serializes reservations across workers and tabs.
  const result = database
    .prepare(
      `INSERT INTO assistant_query_times(visitor_id,asked_at)
    SELECT token_hash,? FROM assistant_visitors WHERE token_hash=? AND expires>?
    AND (SELECT COUNT(*) FROM assistant_query_times WHERE visitor_id=? AND asked_at>?)<?`,
    )
    .run(now, id, now, id, now - windowMs, limit);
  return result.changes > 0;
}
