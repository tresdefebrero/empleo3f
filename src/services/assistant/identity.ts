import type { Database } from "@/types/database/connection";
import { visitorSeconds } from "@/constants/assistant/quota";

import { eq, lte, sql } from "drizzle-orm";
import { assistantVisitors } from "@/database/schema/assistant/visitor";
import { quotaStatus, pruneAssistantQuota } from "./assistant-quota";
import { randomBytes } from "node:crypto";
import { sha256Hex } from "@/utils/crypto/sha256";

export function visitor(database: Database, cookie?: string, now = Date.now()) {
  pruneAssistantQuota(database, now);
  database
    .delete(assistantVisitors)
    .where(lte(assistantVisitors.expires, now))
    .run();
  if (cookie && /^[0-9a-f]{64}$/.test(cookie)) {
    const id = sha256Hex(cookie);
    const known = database
      .select({ exists: sql<number>`1` })
      .from(assistantVisitors)
      .where(eq(assistantVisitors.token_hash, id))
      .get();
    if (known)
      return { id, token: undefined, ...quotaStatus(database, id, now) };
  }
  const token = randomBytes(32).toString("hex"),
    id = sha256Hex(token);
  database
    .insert(assistantVisitors)
    .values({ token_hash: id, expires: now + visitorSeconds * 1000 })
    .run();
  return { id, token, handoff: false, retryAfterMs: 0 };
}
