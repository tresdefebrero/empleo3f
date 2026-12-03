import { argentinaTimeZone } from "@/constants/date-formats";
import { dayMs } from "@/constants/time";
import { sectorNames } from "@/constants/job-sectors";

import { and, eq, gte, inArray, lt, lte, ne, sql } from "drizzle-orm";
import {
  mailOutbox,
  newsletterSchedule,
  subscriberPreferences,
  subscribers,
} from "../lib/schema";
import { transaction } from "../lib/sqlite-transaction";
import { newsletterMessage } from "./newsletter-message";
import { deliverWithSendmail } from "./sendmail";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { sectorName } from "../lib/job-sectors";
import type { Database } from "../lib/database";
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
    database.run(
      sql`INSERT OR IGNORE INTO newsletter_schedule VALUES(1,'daily',0)`,
    );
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
    const end = Number(
      database.get(
        sql`SELECT COALESCE(MAX(id),0) n FROM job_publications WHERE created_at<=${cutoff}`,
      )!.n,
    );
    database.run(sql`INSERT INTO mail_outbox(subscriber,kind,event,secret)
      SELECT s.id,'digest',${slot},json_object('start',s.after_publication,'end',${end},'frequency',${frequency},
        'carried',json((SELECT json_group_array(o.event) FROM mail_outbox o
          WHERE o.subscriber=s.id AND o.kind='job' AND o.sent=0 AND o.event<=${end})))
      FROM subscribers s WHERE s.verified=1 AND (s.after_publication<${end} OR EXISTS(
        SELECT 1 FROM mail_outbox o WHERE o.subscriber=s.id AND o.kind='job' AND o.sent=0 AND o.event<=${end}))`);
    // Unsent alerts from before the migration now belong to this durable digest.
    database.run(sql`DELETE FROM mail_outbox WHERE kind='job' AND sent=0 AND event<=${end}
      AND subscriber IN (SELECT id FROM subscribers WHERE verified=1)`);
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
    const existing = database.get(
      sql`SELECT s.*,COALESCE(pref.active,'[]') active FROM subscribers s LEFT JOIN subscriber_preferences pref ON pref.subscriber=s.id WHERE s.email=${email}`,
    );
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
    database.run(
      sql`UPDATE subscribers SET verified=1,confirmation=NULL,after_publication=CASE WHEN verified=0 THEN (SELECT COALESCE(MAX(id),0) FROM job_publications) ELSE after_publication END WHERE id=${sub.id}`,
    );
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
export type Message = {
  to: string;
  subject: string;
  text: string;
  html?: string;
  report?: Uint8Array;
};
type Delivery = (message: Message, id: string) => Promise<void>;

export function mailDelivery(database: Database): Delivery {
  return async (message, id) => {
    if (process.env.MAIL_TRANSPORT === "local") {
      if (process.env.NODE_ENV === "production")
        throw Error("El correo local requiere un entorno de desarrollo.");
      if (message.report) {
        database.$client.exec(
          "CREATE TABLE IF NOT EXISTS local_mail_reports (id TEXT PRIMARY KEY, html TEXT NOT NULL, pdf BLOB NOT NULL)",
        );
        database.run(
          sql`INSERT OR IGNORE INTO local_mail_reports VALUES(${id},${message.html ?? ""},${message.report})`,
        );
      }
      database.run(
        sql`INSERT OR IGNORE INTO local_mail VALUES(${id},${message.to},${message.subject},${message.text})`,
      );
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
    const sub = database.get(
      sql`SELECT s.*,COALESCE(pref.active,'[]') active,COALESCE(pref.pending,'[]') pending FROM subscribers s LEFT JOIN subscriber_preferences pref ON pref.subscriber=s.id WHERE s.id=${row.subscriber}`,
    );
    const verification = row.kind === "verify";
    const pending: string[] = JSON.parse(String(sub?.pending || "[]"));
    const batch =
      row.kind === "digest" && row.secret
        ? JSON.parse(String(row.secret))
        : undefined;
    const jobs =
      batch && sub?.verified
        ? database
            .all(
              sql`SELECT j.id,j.title,j.location FROM job_publications p
      JOIN jobs j ON j.id=p.job_id WHERE (p.id>${batch.start} OR p.id IN (SELECT value FROM json_each(${JSON.stringify(batch.carried || [])}))) AND p.id<=${batch.end}
        AND NOT EXISTS(SELECT 1 FROM mail_outbox previous WHERE previous.subscriber=${sub.id} AND previous.kind='job' AND previous.event=p.id AND previous.sent=1)
        AND j.status='open' AND j.publication='published'
        AND p.id=(SELECT MAX(latest.id) FROM job_publications latest WHERE latest.job_id=j.id)
        AND (${sub.active}='[]' OR employment_sector(j.title) IN (SELECT value FROM json_each(${sub.active}))) ORDER BY p.id`,
            )
            .map((r) => ({
              id: String(r.id),
              title: String(r.title),
              location: String(r.location || ""),
            }))
        : [];
    const skip =
      !sub ||
      (verification
        ? !sub.confirmation ||
          sub.confirmation !== hash(String(row.secret)) ||
          Number(sub.requested_at) < now - dayMs
        : !jobs.length);
    try {
      if (!skip) {
        const message: Message = verification
          ? {
              to: String(sub.email),
              subject: sub.verified
                ? "Confirmá el cambio de tus alertas de empleo"
                : "Confirmá tus alertas de empleo",
              text:
                "Sectores solicitados: " +
                (pending.length ? pending.join(", ") : "Todos los sectores") +
                ".\nConfirmá esta selección en las próximas 24 horas:\n" +
                base +
                "/api/suscripciones/confirmar?token=" +
                row.secret +
                "\n\nSi no pediste esta alerta, podés ignorar el mensaje.",
            }
          : newsletterMessage({
              to: String(sub.email),
              frequency: batch.frequency,
              jobs,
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
