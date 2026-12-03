import { newsletterMessage } from "./newsletter-message";
import { deliverWithSendmail } from "./sendmail";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { sectorName, sectorNames } from "../lib/job-sectors";
import type { DatabaseSync } from "node:sqlite";
const hash = (text: string) => createHash("sha256").update(text).digest("hex");
const token = () => randomBytes(32).toString("hex");

const registered = new WeakSet<DatabaseSync>();
export function setupMail(database: DatabaseSync) {
  if (registered.has(database)) return;
  database.exec(`CREATE TABLE IF NOT EXISTS subscribers (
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
  database.function("employment_sector", { deterministic: true }, (title) =>
    sectorName(String(title)),
  );
  transaction(database, () => {
    database.exec(`CREATE TABLE IF NOT EXISTS newsletter_schedule(
      id INTEGER PRIMARY KEY CHECK(id=1), frequency TEXT NOT NULL CHECK(frequency IN ('daily','weekly')), last_slot INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS digest_publication_cutoff ON job_publications(created_at,id);`);
    database
      .prepare("INSERT OR IGNORE INTO newsletter_schedule VALUES(1,'daily',0)")
      .run();
  });
  registered.add(database);
}

export type NewsletterFrequency = "daily" | "weekly";
export function readNewsletterFrequency(
  database: DatabaseSync,
): NewsletterFrequency {
  setupMail(database);
  return database
    .prepare("SELECT frequency FROM newsletter_schedule WHERE id=1")
    .get()!.frequency as NewsletterFrequency;
}
export function setNewsletterFrequency(
  database: DatabaseSync,
  frequency: NewsletterFrequency,
) {
  if (frequency !== "daily" && frequency !== "weekly")
    throw Error("Frecuencia inválida.");
  setupMail(database);
  database
    .prepare("UPDATE newsletter_schedule SET frequency=? WHERE id=1")
    .run(frequency);
}

const day = 86400000;
const localClock = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Argentina/Buenos_Aires",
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
  if (Number(parts.hour) < 9) date -= day;
  if (frequency === "weekly")
    date -= ((new Date(date).getUTCDay() + 6) % 7) * day;
  const offset = localClock
    .formatToParts(date)
    .find((part) => part.type === "timeZoneName")!.value;
  const [, sign, hours, minutes] = /^GMT([+-])(\d\d):(\d\d)$/.exec(offset)!;
  return (
    date -
    (sign === "-" ? -1 : 1) * (Number(hours) * 60 + Number(minutes)) * 60000
  );
}
function enqueue(database: DatabaseSync, now: number) {
  // Most worker ticks do not start a write transaction.
  const current = database
    .prepare("SELECT frequency,last_slot FROM newsletter_schedule WHERE id=1")
    .get()!;
  if (
    latestSlot(now, current.frequency as NewsletterFrequency) <=
    Number(current.last_slot)
  )
    return;
  transaction(database, () => {
    const schedule = database
      .prepare("SELECT frequency,last_slot FROM newsletter_schedule WHERE id=1")
      .get()!;
    const frequency = schedule.frequency as NewsletterFrequency;
    const slot = latestSlot(now, frequency);
    if (slot <= Number(schedule.last_slot)) return;
    const cutoff = new Date(slot).toISOString().slice(0, 19).replace("T", " ");
    const end = Number(
      database
        .prepare(
          "SELECT COALESCE(MAX(id),0) n FROM job_publications WHERE created_at<=?",
        )
        .get(cutoff)!.n,
    );
    database
      .prepare(
        `INSERT INTO mail_outbox(subscriber,kind,event,secret)
      SELECT s.id,'digest',?,json_object('start',s.after_publication,'end',?,'frequency',?,
        'carried',json((SELECT json_group_array(o.event) FROM mail_outbox o
          WHERE o.subscriber=s.id AND o.kind='job' AND o.sent=0 AND o.event<=?)))
      FROM subscribers s WHERE s.verified=1 AND (s.after_publication<? OR EXISTS(
        SELECT 1 FROM mail_outbox o WHERE o.subscriber=s.id AND o.kind='job' AND o.sent=0 AND o.event<=?))`,
      )
      .run(slot, end, frequency, end, end, end);
    // Unsent alerts from before the migration now belong to this durable digest.
    database
      .prepare(
        `DELETE FROM mail_outbox WHERE kind='job' AND sent=0 AND event<=?
      AND subscriber IN (SELECT id FROM subscribers WHERE verified=1)`,
      )
      .run(end);
    database
      .prepare(
        "UPDATE subscribers SET after_publication=? WHERE verified=1 AND after_publication<?",
      )
      .run(end, end);
    database
      .prepare("UPDATE newsletter_schedule SET last_slot=? WHERE id=1")
      .run(slot);
  });
}
function transaction<T>(database: DatabaseSync, work: () => T) {
  database.exec("BEGIN IMMEDIATE");
  try {
    const result = work();
    database.exec("COMMIT");
    return result;
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
}
export function subscribe(
  database: DatabaseSync,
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
    const existing = database
      .prepare(
        "SELECT s.*,COALESCE(pref.active,'[]') active FROM subscribers s LEFT JOIN subscriber_preferences pref ON pref.subscriber=s.id WHERE s.email=?",
      )
      .get(email);
    if (
      existing &&
      ((existing.verified && existing.active === selection) ||
        (existing.confirmation &&
          Number(existing.requested_at) > now - 3600000))
    )
      return;
    const raw = token();
    database
      .prepare(
        `INSERT INTO subscribers(email,confirmation,requested_at,unsubscribe) VALUES(?,?,?,?)
      ON CONFLICT(email) DO UPDATE SET confirmation=excluded.confirmation,requested_at=excluded.requested_at`,
      )
      .run(email, hash(raw), now, token());
    const id = database
      .prepare("SELECT id FROM subscribers WHERE email=?")
      .get(email)!.id;
    database
      .prepare(
        `INSERT INTO subscriber_preferences(subscriber,pending) VALUES(?,?) ON CONFLICT(subscriber) DO UPDATE SET pending=excluded.pending`,
      )
      .run(id, selection);
    database
      .prepare("DELETE FROM mail_outbox WHERE subscriber=? AND kind='verify'")
      .run(id);
    database
      .prepare(
        "INSERT INTO mail_outbox(subscriber,kind,event,secret) VALUES(?,'verify',0,?)",
      )
      .run(id, raw);
  });
}
export function confirm(
  database: DatabaseSync,
  value: string,
  now = Date.now(),
) {
  setupMail(database);
  return transaction(database, () => {
    const sub = database
      .prepare(
        "SELECT id,verified FROM subscribers WHERE confirmation=? AND requested_at>=?",
      )
      .get(hash(value), now - 86400000);
    if (!sub) return false;

    database
      .prepare(
        "UPDATE subscriber_preferences SET active=pending WHERE subscriber=?",
      )
      .run(sub.id);
    database
      .prepare(
        `UPDATE subscribers SET verified=1,confirmation=NULL,after_publication=CASE WHEN verified=0 THEN (SELECT COALESCE(MAX(id),0) FROM job_publications) ELSE after_publication END WHERE id=?`,
      )
      .run(sub.id);
    return true;
  });
}
export function unsubscribe(database: DatabaseSync, value: string) {
  setupMail(database);
  return database.prepare("DELETE FROM subscribers WHERE unsubscribe=? AND verified=1").run(value).changes > 0;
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

export function mailDelivery(database: DatabaseSync): Delivery {
  return async (message, id) => {
    if (process.env.MAIL_TRANSPORT === "local") {
      if (process.env.NODE_ENV === "production")
        throw Error("El correo local requiere un entorno de desarrollo.");
      if (message.report) {
        database.exec(
          "CREATE TABLE IF NOT EXISTS local_mail_reports (id TEXT PRIMARY KEY, html TEXT NOT NULL, pdf BLOB NOT NULL)",
        );
        database
          .prepare("INSERT OR IGNORE INTO local_mail_reports VALUES(?,?,?)")
          .run(id, message.html ?? "", message.report);
      }
      database
        .prepare("INSERT OR IGNORE INTO local_mail VALUES(?,?,?,?)")
        .run(id, message.to, message.subject, message.text);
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
  database: DatabaseSync,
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
    const row = database
      .prepare(
        `UPDATE mail_outbox SET lease=?,available=?,attempts=attempts+1
      WHERE id=(SELECT id FROM mail_outbox WHERE kind IN ('verify','digest') AND sent=0 AND available<=? ORDER BY (kind='verify') DESC,id LIMIT 1)
      RETURNING *`,
      )
      .get(claim, now + 120000, now);
    if (!row) break;
    const sub = database
      .prepare(
        "SELECT s.*,COALESCE(pref.active,'[]') active,COALESCE(pref.pending,'[]') pending FROM subscribers s LEFT JOIN subscriber_preferences pref ON pref.subscriber=s.id WHERE s.id=?",
      )
      .get(row.subscriber);
    const verification = row.kind === "verify";
    const pending: string[] = JSON.parse(String(sub?.pending || "[]"));
    const batch =
      row.kind === "digest" && row.secret
        ? JSON.parse(String(row.secret))
        : undefined;
    const jobs =
      batch && sub?.verified
        ? database
            .prepare(
              `SELECT j.id,j.title,j.location FROM job_publications p
      JOIN jobs j ON j.id=p.job_id WHERE (p.id>? OR p.id IN (SELECT value FROM json_each(?))) AND p.id<=?
        AND NOT EXISTS(SELECT 1 FROM mail_outbox previous WHERE previous.subscriber=? AND previous.kind='job' AND previous.event=p.id AND previous.sent=1)
        AND j.status='open' AND j.publication='published'
        AND p.id=(SELECT MAX(latest.id) FROM job_publications latest WHERE latest.job_id=j.id)
        AND (?='[]' OR employment_sector(j.title) IN (SELECT value FROM json_each(?))) ORDER BY p.id`,
            )
            .all(
              batch.start,
              JSON.stringify(batch.carried || []),
              batch.end,
              sub.id,
              sub.active,
              sub.active,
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
          Number(sub.requested_at) < now - 86400000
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
        .prepare(
          "UPDATE mail_outbox SET sent=1,secret=NULL,lease=NULL WHERE id=? AND lease=?",
        )
        .run(row.id, claim);
    } catch {
      failed++;
      database
        .prepare(
          "UPDATE mail_outbox SET lease=NULL,available=? WHERE id=? AND lease=?",
        )
        .run(
          now +
            Math.min(
              3600000,
              30000 * Math.pow(2, Math.min(7, Number(row.attempts) - 1)),
            ),
          row.id,
          claim,
        );
    }
  }
  return { sent, failed };
}
