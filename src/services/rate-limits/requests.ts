import type { Bucket, RateLimitScope } from "@/types/api/rate-limit";
import { publicRateLimits } from "@/constants/api/rate-limits";
import { lt, lte, sql } from "drizzle-orm";
import { createHmac } from "node:crypto";
import { sessionContext } from "@/services/auth/proxy-context";
import { db } from "@/database/connection";
import { apiRateLimits } from "@/database/schema/rate-limits/rate-limit";

export function retryAfter(request: Pick<Request, "headers">, scope: RateLimitScope, mailbox?: {
  address: string;
  bucket: Bucket;
}) {
  const database = db();
  const now = Math.floor(Date.now() / 1000);
  const { global, client } = publicRateLimits[scope];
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
  const delay = personalDelay || reserve(scope, global);
  if (delay) return delay;
  if (mailbox && secret) {
    const digest = createHmac("sha256", secret).update(mailbox.address).digest("hex");
    const mailboxDelay = reserve(scope + ":mail:" + digest, mailbox.bucket);
    if (mailboxDelay) return mailboxDelay;
  }
  return 0;
}
