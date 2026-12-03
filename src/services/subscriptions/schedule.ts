import { and, eq, exists, inArray, lt, lte, ne, or, sql } from "drizzle-orm";
import { argentinaTimeZone } from "@/constants/date-formats";
import { dayMs, minuteMs } from "@/constants/time";
import { jobPublications } from "@/database/schema/offers/publication";
import { mailOutbox } from "@/database/schema/subscriptions/outbox";
import { newsletterSchedule } from "@/database/schema/subscriptions/newsletter-schedule";
import { subscribers } from "@/database/schema/subscriptions/subscriber";
import { transaction } from "@/database/transaction";
import type { Database } from "@/types/database/connection";
import type { NewsletterFrequency } from "@/types/subscriptions/newsletter";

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

const localClock = new Intl.DateTimeFormat("en-CA", {
  timeZone: argentinaTimeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  hourCycle: "h23",
  timeZoneName: "longOffset",
});

function latestSlot(now: number, frequency: NewsletterFrequency) {
  const parts = Object.fromEntries(
    localClock.formatToParts(now).map((part) => [part.type, part.value]),
  );
  let date = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    9,
  );
  if (Number(parts.hour) < 9) date -= dayMs;
  if (frequency === "weekly")
    date -= ((new Date(date).getUTCDay() + 6) % 7) * dayMs;
  const offset = localClock
    .formatToParts(date)
    .find((part) => part.type === "timeZoneName")!.value;
  const [, sign, hours, minutes] = /^GMT([+-])(\d\d):(\d\d)$/.exec(offset)!;
  return (
    date -
    (sign === "-" ? -1 : 1) * (Number(hours) * 60 + Number(minutes)) * minuteMs
  );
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
    const cutoff = new Date(slot).toISOString().slice(0, 19).replace("T", " ");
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
              eq(subscribers.verified, 1),
              or(lt(subscribers.after_publication, end), exists(alertsExist)),
            ),
          ),
      )
      .run();
    // Unsent alerts from before the migration now belong to this durable digest.
    const verified = database
      .select({ id: subscribers.id })
      .from(subscribers)
      .where(eq(subscribers.verified, 1));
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
          eq(subscribers.verified, 1),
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
