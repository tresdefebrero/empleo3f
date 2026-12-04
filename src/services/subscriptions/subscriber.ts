import { randomBytes } from "node:crypto";
import { sha256Hex } from "@/utils/crypto/sha256";
import { and, eq, gte, notLike, sql } from "drizzle-orm";
import { demoEmailDomain } from "@/constants/demo";
import { sectorNames } from "@/constants/job-sectors";
import { dayMs, hourMs } from "@/constants/time";
import { jobPublications } from "@/database/schema/offers/publication";
import { mailOutbox } from "@/database/schema/subscriptions/outbox";
import { subscriberPreferences } from "@/database/schema/subscriptions/preferences";
import { subscribers } from "@/database/schema/subscriptions/subscriber";
import { transaction } from "@/database/transaction";
import type { Database } from "@/types/database/connection";

const createSubscriptionToken = () => randomBytes(32).toString("hex");

function subscriberSelection(database: Database) {
  return database
    .select({
      id: subscribers.id,
      email: subscribers.email,
      verified: subscribers.verified,
      confirmation: subscribers.confirmation,
      requested_at: subscribers.requested_at,
      unsubscribe: subscribers.unsubscribe,
      active: sql<string>`coalesce(${subscriberPreferences.active}, '[]')`,
      pending: sql<string>`coalesce(${subscriberPreferences.pending}, '[]')`,
    })
    .from(subscribers)
    .leftJoin(
      subscriberPreferences,
      eq(subscriberPreferences.subscriber, subscribers.id),
    );
}

export function subscriberForDelivery(database: Database, id: number) {
  return subscriberSelection(database)
    .where(and(eq(subscribers.id, id), eligibleSubscriptionEmail()))
    .get();
}

const demoEmailSuffix = "@" + demoEmailDomain;
export function eligibleSubscriptionEmail() {
  return notLike(sql`lower(${subscribers.email})`, "%" + demoEmailSuffix);
}

export function subscribe(
  database: Database,
  email: string,
  now = Date.now(),
  categories: readonly string[] = [],
) {
  if (email.toLowerCase().endsWith(demoEmailSuffix)) return;
  if (
    categories.some(
      (category) => !sectorNames.some((name) => name === category),
    )
  )
    throw Error("Seleccioná un sector válido.");
  const selection = JSON.stringify([...new Set(categories)].sort());
  transaction(database, () => {
    const existing = subscriberSelection(database)
      .where(eq(subscribers.email, email))
      .get();
    if (
      existing &&
      ((existing.verified && existing.active === selection) ||
        (existing.confirmation &&
          Number(existing.requested_at) > now - hourMs))
    )
      return;
    const raw = createSubscriptionToken();
    const confirmation = sha256Hex(raw);
    const { id } = database
      .insert(subscribers)
      .values({
        email,
        confirmation,
        requested_at: now,
        unsubscribe: createSubscriptionToken(),
      })
      .onConflictDoUpdate({
        target: subscribers.email,
        set: { confirmation, requested_at: now },
      })
      .returning({ id: subscribers.id })
      .get()!;
    database
      .insert(subscriberPreferences)
      .values({ subscriber: id, pending: selection })
      .onConflictDoUpdate({
        target: subscriberPreferences.subscriber,
        set: { pending: selection },
      })
      .run();
    database
      .delete(mailOutbox)
      .where(and(eq(mailOutbox.subscriber, id), eq(mailOutbox.kind, "verify")))
      .run();
    database
      .insert(mailOutbox)
      .values({ subscriber: id, kind: "verify", event: 0, secret: raw })
      .run();
  });
}

export function confirmSubscription(
  database: Database,
  value: string,
  now = Date.now(),
) {
  return transaction(database, () => {
    const sub = database
      .select({ id: subscribers.id, verified: subscribers.verified })
      .from(subscribers)
      .where(
        and(
          eq(subscribers.confirmation, sha256Hex(value)),
          gte(subscribers.requested_at, now - dayMs),
          eligibleSubscriptionEmail(),
        ),
      )
      .get();
    if (!sub) return false;

    database
      .update(subscriberPreferences)
      .set({ active: sql`${subscriberPreferences.pending}` })
      .where(eq(subscriberPreferences.subscriber, sub.id))
      .run();
    const publication = database
      .select({ id: sql<number>`coalesce(max(${jobPublications.id}), 0)` })
      .from(jobPublications);
    database
      .update(subscribers)
      .set({
        verified: 1,
        confirmation: null,
        after_publication: sql`CASE WHEN ${subscribers.verified} = 0 THEN (${publication}) ELSE ${subscribers.after_publication} END`,
      })
      .where(eq(subscribers.id, sub.id))
      .run();
    return true;
  });
}

export function unsubscribe(database: Database, value: string) {
  return (
    database
      .delete(subscribers)
      .where(
        and(
          eq(subscribers.unsubscribe, value),
          eq(subscribers.verified, 1),
          eligibleSubscriptionEmail(),
        ),
      )
      .run().changes > 0
  );
}
