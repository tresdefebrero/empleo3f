import type { Delivery, Message } from "@/services/mail/message";
import { subscriptionConfirmation } from "@/services/mail/templates/confirmation";
import { argentinaTimeZone } from "@/constants/date-formats";
import { dayMs } from "@/constants/time";
import { sectorNames } from "@/constants/job-sectors";

import {
  and,
  eq,
  exists,
  gt,
  gte,
  inArray,
  lt,
  lte,
  ne,
  notExists,
  or,
  sql,
} from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import {
  jobPublications,
  jobs,
  localMail,
  localMailReports,
  mailOutbox,
  newsletterSchedule,
  subscriberPreferences,
  subscribers,
} from "@/lib/data/schema";
import { transaction } from "@/lib/data/sqlite-transaction";
import { newsletterMessage } from "@/services/mail/templates/newsletter-message";
import { deliverWithSendmail } from "@/services/mail/sendmail";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { sectorName } from "@/lib/offers/job-sectors";
import type { Database } from "@/lib/data/database";
const hash = (text: string) => createHash("sha256").update(text).digest("hex");
const token = () => randomBytes(32).toString("hex");

const registered = new WeakSet<Database>();
export function setupMail(database: Database) {
  if (registered.has(database)) return;
  database.$client.exec(`CREATE TABLE IF NOT EXISTS subscribers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,email TEXT NOT NULL UNIQUE,verified INTEGER NOT NULL DEFAULT 0,
    confirmation TEXT,requested_at INTEGER NOT NULL,unsubscribe TEXT NOT NULL,after_publication INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS subscriber_preferences (
      subscriber INTEGER PRIMARY KEY REFERENCES subscribers(id) ON DELETE CASCADE,
      active TEXT NOT NULL DEFAULT '[]', pending TEXT NOT NULL DEFAULT '[]');
    CREATE TABLE IF NOT EXISTS mail_outbox (
    id INTEGER PRIMARY KEY AUTOINCREMENT,subscriber INTEGER REFERENCES subscribers(id) ON DELETE CASCADE,
    kind TEXT NOT NULL,event INTEGER NOT NULL,secret TEXT,available INTEGER NOT NULL DEFAULT 0,attempts INTEGER NOT NULL DEFAULT 0,
    lease TEXT,sent INTEGER NOT NULL DEFAULT 0,UNIQUE(subscriber,kind,event));
    CREATE TABLE IF NOT EXISTS local_mail (id TEXT PRIMARY KEY,recipient TEXT,subject TEXT,body TEXT);`);
  database.$client.function(
    "employment_sector",
    { deterministic: true },
    (title) => sectorName(String(title)),
  );
  transaction(database, () => {
    database.$client.exec(`CREATE TABLE IF NOT EXISTS newsletter_schedule(
      id INTEGER PRIMARY KEY CHECK(id=1), frequency TEXT NOT NULL CHECK(frequency IN ('daily','weekly')), last_slot INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS digest_publication_cutoff ON job_publications(created_at,id);`);
    database
      .insert(newsletterSchedule)
      .values({ id: 1, frequency: "daily", last_slot: 0 })
      .onConflictDoNothing({ target: newsletterSchedule.id })
      .run();
  });
  registered.add(database);
}

export type NewsletterFrequency = "daily" | "weekly";
export function readNewsletterFrequency(
  database: Database,
): NewsletterFrequency {
  setupMail(database);
  return database
    .select({ frequency: newsletterSchedule.frequency })
    .from(newsletterSchedule)
    .where(eq(newsletterSchedule.id, 1))
    .get()!.frequency as NewsletterFrequency;
}
export function setNewsletterFrequency(
  database: Database,
  frequency: NewsletterFrequency,
) {
  if (frequency !== "daily" && frequency !== "weekly")
    throw Error("Frecuencia inválida.");
  setupMail(database);
  return (
    database
      .update(newsletterSchedule)
      .set({ frequency: frequency })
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
    (sign === "-" ? -1 : 1) * (Number(hours) * 60 + Number(minutes)) * 60000
  );
}
function enqueue(database: Database, now: number) {
  // Most worker ticks do not start a write transaction.
  const current = database
    .select({
      frequency: newsletterSchedule.frequency,
      last_slot: newsletterSchedule.last_slot,
    })
    .from(newsletterSchedule)
    .where(eq(newsletterSchedule.id, 1))
    .get()!;
  if (
    latestSlot(now, current.frequency as NewsletterFrequency) <=
    Number(current.last_slot)
  )
    return;
  transaction(database, () => {
    const schedule = database
      .select({
        frequency: newsletterSchedule.frequency,
        last_slot: newsletterSchedule.last_slot,
      })
      .from(newsletterSchedule)
      .where(eq(newsletterSchedule.id, 1))
      .get()!;
    const frequency = schedule.frequency as NewsletterFrequency;
    const slot = latestSlot(now, frequency);
    if (slot <= Number(schedule.last_slot)) return;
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

export function subscribe(
  database: Database,
  email: string,
  now = Date.now(),
  categories: readonly string[] = [],
) {
  if (
    categories.some(
      (category) => !sectorNames.some((name) => name === category),
    )
  )
    throw Error("Seleccioná un sector válido.");
  const selection = JSON.stringify([...new Set(categories)].sort());
  setupMail(database);
  transaction(database, () => {
    const existing = subscriberSelection(database)
      .where(eq(subscribers.email, email))
      .get();
    if (
      existing &&
      ((existing.verified && existing.active === selection) ||
        (existing.confirmation &&
          Number(existing.requested_at) > now - 3600000))
    )
      return;
    const raw = token();
    const confirmation = hash(raw);
    const { id } = database
      .insert(subscribers)
      .values({
        email,
        confirmation,
        requested_at: now,
        unsubscribe: token(),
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
export function confirm(database: Database, value: string, now = Date.now()) {
  setupMail(database);
  return transaction(database, () => {
    const sub = database
      .select({ id: subscribers.id, verified: subscribers.verified })
      .from(subscribers)
      .where(
        and(
          eq(subscribers.confirmation, hash(value)),
          gte(subscribers.requested_at, now - dayMs),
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
  setupMail(database);
  return (
    database
      .delete(subscribers)
      .where(
        and(eq(subscribers.unsubscribe, value), eq(subscribers.verified, 1)),
      )
      .run().changes > 0
  );
}
export function appBase() {
  const base = new URL(process.env.APP_BASE_URL || "http://localhost:3000");
  if (
    process.env.NODE_ENV === "production" &&
    (!process.env.APP_BASE_URL || base.protocol !== "https:")
  )
    throw Error("Configurá APP_BASE_URL con la URL pública HTTPS.");
  return base.origin;
}
export function mailDelivery(database: Database): Delivery {
  return async (message, id) => {
    if (process.env.MAIL_TRANSPORT === "local") {
      if (process.env.NODE_ENV === "production")
        throw Error("El correo local requiere un entorno de desarrollo.");
      if (message.report) {
        database.$client.exec(
          "CREATE TABLE IF NOT EXISTS local_mail_reports (id TEXT PRIMARY KEY, html TEXT NOT NULL, pdf BLOB NOT NULL)",
        );
        database
          .insert(localMailReports)
          .values({ id, html: message.html ?? "", pdf: message.report })
          .onConflictDoNothing({ target: localMailReports.id })
          .run();
      }
      database
        .insert(localMail)
        .values({
          id,
          recipient: message.to,
          subject: message.subject,
          body: message.text,
        })
        .onConflictDoNothing({ target: localMail.id })
        .run();
      return;
    }
    if (process.env.MAIL_TRANSPORT === "sendmail")
      return deliverWithSendmail(message, id);
    if (!process.env.RESEND_API_KEY || !process.env.MAIL_FROM)
      throw Error("Configuración de correo incompleta.");
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(15000),
      headers: {
        Authorization: "Bearer " + process.env.RESEND_API_KEY,
        "Content-Type": "application/json",
        "Idempotency-Key": id,
      },
      body: JSON.stringify({
        from: process.env.MAIL_FROM,
        to: [message.to],
        subject: message.subject,
        text: message.text,
        html: message.html,
        attachments: message.report
          ? [
              {
                filename: "postulacion.pdf",
                content: Buffer.from(message.report).toString("base64"),
              },
            ]
          : undefined,
      }),
    });
    if (!response.ok) throw Error("Falló la entrega de correo.");
  };
}

function digestOffers(
  database: Database,
  subscriber: number,
  active: string,
  batch: { start: number; end: number; carried?: number[] },
) {
  const latest = alias(jobPublications, "latest");
  const latestPublication = database
    .select({ id: sql<number>`max(${latest.id})` })
    .from(latest)
    .where(eq(latest.job_id, jobs.id));
  const previouslySent = database
    .select({ id: mailOutbox.id })
    .from(mailOutbox)
    .where(
      and(
        eq(mailOutbox.subscriber, subscriber),
        eq(mailOutbox.kind, "job"),
        eq(mailOutbox.event, jobPublications.id),
        eq(mailOutbox.sent, 1),
      ),
    );
  return database
    .select({ id: jobs.id, title: jobs.title, location: jobs.location })
    .from(jobPublications)
    .innerJoin(jobs, eq(jobs.id, jobPublications.job_id))
    .where(
      and(
        or(
          gt(jobPublications.id, batch.start),
          sql`${jobPublications.id} IN (SELECT value FROM json_each(${JSON.stringify(batch.carried || [])}))`,
        ),
        lte(jobPublications.id, batch.end),
        notExists(previouslySent),
        eq(jobs.status, "open"),
        eq(jobs.publication, "published"),
        eq(jobPublications.id, latestPublication),
        sql`(${active} = '[]' OR employment_sector(${jobs.title}) IN (SELECT value FROM json_each(${active})))`,
      ),
    )
    .orderBy(jobPublications.id)
    .all();
}

export async function drain(
  database: Database,
  deliver?: Delivery,
  now = Date.now(),
  limit = 50,
) {
  setupMail(database);
  const base = appBase();
  const send = deliver ?? mailDelivery(database);
  enqueue(database, now);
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
        available: now + 120000,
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
        : subscriberSelection(database)
            .where(eq(subscribers.id, row.subscriber))
            .get();
    const verification = row.kind === "verify";
    const pending: string[] = JSON.parse(String(sub?.pending || "[]"));
    const batch =
      row.kind === "digest" && row.secret
        ? JSON.parse(String(row.secret))
        : undefined;
    const offers =
      batch && sub?.verified
        ? digestOffers(database, sub.id, sub.active, batch)
        : [];
    const skip =
      !sub ||
      (verification
        ? !sub.confirmation ||
          sub.confirmation !== hash(String(row.secret)) ||
          Number(sub.requested_at) < now - dayMs
        : !offers.length);
    try {
      if (!skip) {
        const message: Message = verification
          ? subscriptionConfirmation({
              to: String(sub.email),
              verified: !!sub.verified,
              sectors: pending,
              base,
              token: String(row.secret),
            })
          : newsletterMessage({
              to: String(sub.email),
              frequency: batch.frequency,
              jobs: offers,
              base,
              unsubscribeToken: String(sub.unsubscribe),
            });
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
      const retryDelay = Math.min(
        3600000,
        30000 * 2 ** Math.min(7, row.attempts - 1),
      );
      database
        .update(mailOutbox)
        .set({ lease: null, available: now + retryDelay })
        .where(leaseFilter)
        .run();
    }
  }
  return { sent, failed };
}
