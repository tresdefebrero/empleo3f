import { randomUUID } from "node:crypto";
import { and, eq, gt, lte } from "drizzle-orm";
import { municipalCodeMinutes } from "@/constants/auth/municipal-otp";
import { minuteMs } from "@/constants/time";
import { authCodeDeliveries as queue } from "@/database/schema/auth/code-delivery";
import type { Database } from "@/types/database/connection";
import { municipalMailbox } from "@/schemas/auth/municipal-mailbox";
import { mailDelivery } from "@/services/mail/delivery";
import { municipalCodeMessage } from "@/services/mail/templates/municipal-code";
import { getAuth } from "./config";

export function queueMunicipalCode(database: Database, email: string) {
  const now = Date.now();
  const expires = now + municipalCodeMinutes * minuteMs;
  database.insert(queue)
    .values({ email, available: now, expires })
    .onConflictDoUpdate({ target: queue.email, set: { expires } })
    .run();
}

export async function drainMunicipalCodes(database: Database) {
  const now = Date.now();
  database.delete(queue).where(lte(queue.expires, now)).run();
  let sent = 0;
  let failed = 0;
  for (let i = 0; i < 50; i++) {
    const next = database.select({ email: queue.email }).from(queue)
      .where(and(gt(queue.expires, Date.now()), lte(queue.available, now)))
      .orderBy(queue.available).limit(1);
    const lease = randomUUID();
    const row = database.update(queue)
      .set({ available: Date.now() + minuteMs, lease })
      .where(eq(queue.email, next)).returning().get();
    if (!row) break;
    try {
      const auth = getAuth();
      if (!auth) throw new Error("Authentication is unavailable");
      const email = municipalMailbox.parse(row.email);
      const code = await auth.api.createVerificationOTP({ body: { email, type: "sign-in" } });
      await mailDelivery(database)(municipalCodeMessage(email, code), lease);
      database.delete(queue).where(and(eq(queue.email, row.email), eq(queue.lease, lease))).run();
      sent++;
    } catch {
      // The lease makes failed or interrupted deliveries eligible for retry until expiry.
      failed++;
    }
  }
  return { sent, failed };
}
