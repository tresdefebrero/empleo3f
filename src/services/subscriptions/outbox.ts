import { randomUUID } from "node:crypto";
import { deliveryRetryDelayMs } from "@/services/mail/retry";
import { and, eq, inArray, lte, sql } from "drizzle-orm";
import { dayMs, minuteMs } from "@/constants/time";
import { mailOutbox } from "@/database/schema/subscriptions/outbox";
import { mailBaseUrl } from "@/services/mail/base-url";
import { mailDelivery } from "@/services/mail/delivery";
import { subscriptionConfirmation } from "@/services/mail/templates/confirmation";
import { newsletterMessage } from "@/services/mail/templates/newsletter-message";
import type { Database } from "@/types/database/connection";
import type { Delivery } from "@/types/mail/message";
import type { NewsletterBatch } from "@/types/subscriptions/newsletter";
import { newsletterOffers } from "./newsletter-offers";
import { enqueueNewsletter } from "./schedule";
import { subscriberForDelivery } from "./subscriber";
import { sha256Hex } from "@/utils/crypto/sha256";

export async function drainSubscriptionMail(
  database: Database,
  deliver?: Delivery,
  now = Date.now(),
  limit = 50,
) {
  const base = mailBaseUrl();
  const send = deliver ?? mailDelivery(database);
  enqueueNewsletter(database, now);
  let sent = 0,
    failed = 0;
  for (let index = 0; index < limit; index++) {
    const claim = randomUUID();
    const next = database
      .select({ id: mailOutbox.id })
      .from(mailOutbox)
      .where(
        and(
          inArray(mailOutbox.kind, ["verify", "digest"]),
          eq(mailOutbox.sent, 0),
          lte(mailOutbox.available, now),
        ),
      )
      .orderBy(sql`(${mailOutbox.kind}='verify') DESC`, mailOutbox.id)
      .limit(1);
    const row = database
      .update(mailOutbox)
      .set({
        lease: claim,
        available: now + 2 * minuteMs,
        attempts: sql`${mailOutbox.attempts} + 1`,
      })
      .where(eq(mailOutbox.id, next))
      .returning()
      .get();
    if (!row) break;
    const leaseFilter = and(
      eq(mailOutbox.id, row.id),
      eq(mailOutbox.lease, claim),
    );
    const sub =
      row.subscriber === null
        ? undefined
        : subscriberForDelivery(database, row.subscriber);
    const verification = row.kind === "verify";
    const pending: string[] = JSON.parse(String(sub?.pending || "[]"));
    const batch =
      row.kind === "digest" && row.secret
        ? (JSON.parse(String(row.secret)) as NewsletterBatch)
        : undefined;
    const offers =
      batch && sub?.verified
        ? newsletterOffers(database, sub.id, sub.active, batch)
        : [];
    const verificationReady =
      verification &&
      !!sub?.confirmation &&
      sub.confirmation === sha256Hex(String(row.secret)) &&
      Number(sub.requested_at) >= now - dayMs;
    try {
      const message = !sub
        ? undefined
        : verificationReady
          ? subscriptionConfirmation({
              to: String(sub.email),
              verified: !!sub.verified,
              sectors: pending,
              base,
              token: String(row.secret),
            })
          : batch && offers.length
            ? newsletterMessage({
                to: String(sub.email),
                frequency: batch.frequency,
                jobs: offers,
                base,
                unsubscribeToken: String(sub.unsubscribe),
              })
            : undefined;
      if (message) {
        await send(message, "empleo3f-" + row.id);
        sent++;
      }
      database
        .update(mailOutbox)
        .set({ sent: 1, secret: null, lease: null })
        .where(leaseFilter)
        .run();
    } catch {
      failed++;
      database
        .update(mailOutbox)
        .set({
          lease: null,
          available: now + deliveryRetryDelayMs(row.attempts),
        })
        .where(leaseFilter)
        .run();
    }
  }
  return { sent, failed };
}
