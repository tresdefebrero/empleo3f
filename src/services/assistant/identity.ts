import { visitorSeconds } from "@/constants/assistant/quota";

export { visitorSeconds } from "@/constants/assistant/quota";
import { eq, lte, sql } from "drizzle-orm";
import { assistantVisitors } from "@/lib/data/schema";
import { quotaStatus, setupAssistantQuota } from "./assistant-quota";
import { createHash, randomBytes } from "node:crypto";
import type { Database } from "@/lib/data/database";

const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");
export function visitor(database: Database, cookie?: string, now = Date.now()) {
  database.$client
    .exec(`CREATE TABLE IF NOT EXISTS assistant_visitors(token_hash TEXT PRIMARY KEY,used INTEGER NOT NULL DEFAULT 0,expires INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS assistant_visitor_expiry ON assistant_visitors(expires);
    CREATE TABLE IF NOT EXISTS assistant_answers(key TEXT PRIMARY KEY,answer TEXT NOT NULL);`);
  setupAssistantQuota(database, now);
  database
    .delete(assistantVisitors)
    .where(lte(assistantVisitors.expires, now))
    .run();
  if (cookie && /^[0-9a-f]{64}$/.test(cookie)) {
    const id = digest(cookie);
    const known = database
      .select({ exists: sql<number>`1` })
      .from(assistantVisitors)
      .where(eq(assistantVisitors.token_hash, id))
      .get();
    if (known)
      return { id, token: undefined, ...quotaStatus(database, id, now) };
  }
  const token = randomBytes(32).toString("hex"),
    id = digest(token);
  database
    .insert(assistantVisitors)
    .values({ token_hash: id, expires: now + visitorSeconds * 1000 })
    .run();
  return { id, token, handoff: false, retryAfterMs: 0 };
}
