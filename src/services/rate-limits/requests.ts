import type { Bucket } from "@/types/api/rate-limit";
import { lt, lte, sql } from "drizzle-orm";
import { createHmac } from "node:crypto";
import { sessionContext } from "@/lib/auth/session-context";
import { db } from "@/services/database/connection";
import { apiRateLimits } from "@/services/rate-limits/schema/rate-limit";

const limits = {
  assistantSession: {
    global: { limit: 180, seconds: 60 },
    client: { limit: 30, seconds: 60 },
  },
  assistant: {
    global: { limit: 120, seconds: 60 },
    client: { limit: 20, seconds: 60 },
  },
  subscription: {
    global: { limit: 150, seconds: 1800 },
    client: { limit: 12, seconds: 1800 },
  },
  proposal: {
    global: { limit: 120, seconds: 1800 },
    client: { limit: 10, seconds: 1800 },
  },
  application: {
    global: { limit: 120, seconds: 60 },
    client: { limit: 20, seconds: 60 },
  },
} satisfies Record<string, { global: Bucket; client: Bucket }>;

export function retryAfter(request: Request, scope: keyof typeof limits) {
  const database = db();
  const now = Math.floor(Date.now() / 1000);
  const { global, client } = limits[scope];
  const { ip } = sessionContext(request.headers);
  const secret = process.env.BETTER_AUTH_SECRET;
  const identity =
    ip && secret ? createHmac("sha256", secret).update(ip).digest("hex") : null;

  database.delete(apiRateLimits).where(lte(apiRateLimits.expires, now)).run();
  function reserve(key: string, { limit, seconds }: Bucket) {
    const start = now - (now % seconds);
    const expires = start + seconds;
    const row = database
      .insert(apiRateLimits)
      .values({ key, expires, count: 1 })
      .onConflictDoUpdate({
        target: [apiRateLimits.key, apiRateLimits.expires],
        set: { count: sql`${apiRateLimits.count} + 1` },
        setWhere: lt(apiRateLimits.count, limit),
      })
      .returning({ count: apiRateLimits.count })
      .get();
    return row ? 0 : expires - now;
  }
  const personalDelay = identity ? reserve(scope + ":" + identity, client) : 0;
  return personalDelay || reserve(scope, global);
}
