import { and, eq, exists, inArray, lt, lte, ne, or, sql } from "drizzle-orm";
import { dayMs } from "@/constants/time";
import { jobPublications } from "@/database/schema/offers/publication";
import { mailOutbox } from "@/database/schema/subscriptions/outbox";
import { newsletterSchedule } from "@/database/schema/subscriptions/newsletter-schedule";
import { subscribers } from "@/database/schema/subscriptions/subscriber";
import { transaction } from "@/database/transaction";
import type { Database } from "@/types/database/connection";
import type { NewsletterFrequency } from "@/types/subscriptions/newsletter";
import { argentinaClock } from "@/utils/date/argentina-clock";
import { mondayFirstIndex } from "@/utils/date/date-only";
import { formatSqliteTimestamp } from "@/utils/date/sqlite";
import { eligibleSubscriptionEmail } from "./subscriber";

export function readNewsletterFrequency(
  database: Database,
): NewsletterFrequency {
  return database
    .select({ frequency: newsletterSchedule.frequency })
    .from(newsletterSchedule)
    .where(eq(newsletterSchedule.id, 1))
    .get()!.frequency;
}

export function setNewsletterFrequency(
  database: Database,
  frequency: NewsletterFrequency,
) {
  if (frequency !== "daily" && frequency !== "weekly")
    throw Error("Frecuencia inválida.");
  return (
    database
      .update(newsletterSchedule)
      .set({ frequency })
      .where(
        and(
          eq(newsletterSchedule.id, 1),
          ne(newsletterSchedule.frequency, frequency),
        ),
      )
      .run().changes > 0
  );
}

function latestSlot(now: number, frequency: NewsletterFrequency) {
  const { year, month, day, hour } = argentinaClock(now);
  let date = Date.UTC(year, month - 1, day, 9);
  if (hour < 9) date -= dayMs;
  if (frequency === "weekly") {
    date -= mondayFirstIndex(new Date(date).getUTCDay()) * dayMs;
  }
  return date - argentinaClock(date).offsetMs;
}

export function enqueueNewsletter(database: Database, now: number) {
  // Most worker ticks do not start a write transaction.
  const current = database
    .select({
      frequency: newsletterSchedule.frequency,
      last_slot: newsletterSchedule.last_slot,
    })
    .from(newsletterSchedule)
    .where(eq(newsletterSchedule.id, 1))
    .get()!;
  if (latestSlot(now, current.frequency) <= current.last_slot) return;
  transaction(database, () => {
    const schedule = database
      .select({
        frequency: newsletterSchedule.frequency,
        last_slot: newsletterSchedule.last_slot,
      })
      .from(newsletterSchedule)
      .where(eq(newsletterSchedule.id, 1))
      .get()!;
    const frequency = schedule.frequency;
    const slot = latestSlot(now, frequency);
    if (slot <= schedule.last_slot) return;
    const cutoff = formatSqliteTimestamp(slot);
    const { id: end } = database
      .select({
        id: sql<number>`coalesce(max(${jobPublications.id}), 0)`.mapWith(
          Number,
        ),
      })
      .from(jobPublications)
      .where(lte(jobPublications.created_at, cutoff))
      .get()!;
    const pendingAlerts = and(
      eq(mailOutbox.subscriber, subscribers.id),
      eq(mailOutbox.kind, "job"),
      eq(mailOutbox.sent, 0),
      lte(mailOutbox.event, end),
    );
    const carriedEvents = database
      .select({ events: sql<string>`json_group_array(${mailOutbox.event})` })
      .from(mailOutbox)
      .where(pendingAlerts);
    const alertsExist = database
      .select({ id: mailOutbox.id })
      .from(mailOutbox)
      .where(pendingAlerts);
    const verifiedRecipient = and(eq(subscribers.verified, 1), eligibleSubscriptionEmail());
    database
      .insert(mailOutbox)
      .select(
        database
          .select({
            subscriber: subscribers.id,
            kind: sql<string>`'digest'`.as("kind"),
            event: sql<number>`${slot}`.as("event"),
            secret: sql<string>`json_object(
              'start', ${subscribers.after_publication}, 'end', ${end}, 'frequency', ${frequency},
              'carried', json((${carriedEvents}))
            )`.as("secret"),
          })
          .from(subscribers)
          .where(
            and(
              verifiedRecipient,
              or(lt(subscribers.after_publication, end), exists(alertsExist)),
            ),
          ),
      )
      .run();
    // Unsent alerts from before the migration now belong to this durable digest.
    const verified = database
      .select({ id: subscribers.id })
      .from(subscribers)
      .where(verifiedRecipient);
    database
      .delete(mailOutbox)
      .where(
        and(
          eq(mailOutbox.kind, "job"),
          eq(mailOutbox.sent, 0),
          lte(mailOutbox.event, end),
          inArray(mailOutbox.subscriber, verified),
        ),
      )
      .run();
    database
      .update(subscribers)
      .set({ after_publication: end })
      .where(
        and(
          verifiedRecipient,
          lt(subscribers.after_publication, end),
        ),
      )
      .run();
    database
      .update(newsletterSchedule)
      .set({ last_slot: slot })
      .where(eq(newsletterSchedule.id, 1))
      .run();
  });
}
