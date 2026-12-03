import { quotaStatus, setupAssistantQuota } from "./assistant-quota";
import { createHash, randomBytes } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";

export const visitorSeconds = 365 * 86400;
const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");
export function visitor(
  database: DatabaseSync,
  cookie?: string,
  now = Date.now(),
) {
  database.exec(`CREATE TABLE IF NOT EXISTS assistant_visitors(token_hash TEXT PRIMARY KEY,used INTEGER NOT NULL DEFAULT 0,expires INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS assistant_visitor_expiry ON assistant_visitors(expires);
    CREATE TABLE IF NOT EXISTS assistant_answers(key TEXT PRIMARY KEY,answer TEXT NOT NULL);`);
  setupAssistantQuota(database, now);
  database.prepare("DELETE FROM assistant_visitors WHERE expires<=?").run(now);
  if (cookie && /^[0-9a-f]{64}$/.test(cookie)) {
    const id = digest(cookie);
    const known = database
      .prepare("SELECT 1 FROM assistant_visitors WHERE token_hash=?")
      .get(id);
    if (known)
      return { id, token: undefined, ...quotaStatus(database, id, now) };
  }
  const token = randomBytes(32).toString("hex"),
    id = digest(token);
  database
    .prepare("INSERT INTO assistant_visitors(token_hash,expires) VALUES(?,?)")
    .run(id, now + visitorSeconds * 1000);
  return { id, token, handoff: false, retryAfterMs: 0 };
}
