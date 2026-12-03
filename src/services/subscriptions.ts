import { deliverWithSendmail } from "./sendmail";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { sectorName, sectorNames } from "../lib/job-sectors";
import type { DatabaseSync } from "node:sqlite";
const hash = (text: string) => createHash("sha256").update(text).digest("hex");
const token = () => randomBytes(32).toString("hex");

const registered = new WeakSet<DatabaseSync>();
export function setupMail(database: DatabaseSync) {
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
  if (!registered.has(database)) {
    database.function("employment_sector", { deterministic: true }, (title) =>
      sectorName(String(title)),
    );
    registered.add(database);
  }
}

function enqueue(database: DatabaseSync, subscriber: number | null = null) {
  database
    .prepare(
      `INSERT OR IGNORE INTO mail_outbox(subscriber,kind,event)
    SELECT s.id,'job',p.id FROM subscribers s JOIN job_publications p ON p.id>s.after_publication
    JOIN jobs j ON j.id=p.job_id AND j.status='open' AND j.publication='published' AND p.id=(SELECT MAX(latest.id) FROM job_publications latest WHERE latest.job_id=p.job_id)
    LEFT JOIN subscriber_preferences pref ON pref.subscriber=s.id
    WHERE s.verified=1 AND (? IS NULL OR s.id=?)
    AND (COALESCE(pref.active,'[]')='[]' OR employment_sector(j.title) IN (SELECT value FROM json_each(pref.active)))`,
    )
    .run(subscriber, subscriber);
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
    if (sub.verified) enqueue(database, Number(sub.id));
    database
      .prepare(
        "UPDATE subscriber_preferences SET active=pending WHERE subscriber=?",
      )
      .run(sub.id);
    database
      .prepare(
        `UPDATE subscribers SET verified=1,confirmation=NULL,after_publication=(SELECT COALESCE(MAX(id),0) FROM job_publications) WHERE id=?`,
      )
      .run(sub.id);
    return true;
  });
}
export function unsubscribe(database: DatabaseSync, value: string) {
  setupMail(database);
  database.prepare("DELETE FROM subscribers WHERE unsubscribe=?").run(value);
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
  enqueue(database);
  let sent = 0,
    failed = 0;
  for (let index = 0; index < limit; index++) {
    const claim = randomUUID();
    const row = database
      .prepare(
        `UPDATE mail_outbox SET lease=?,available=?,attempts=attempts+1
      WHERE id=(SELECT id FROM mail_outbox WHERE sent=0 AND available<=? ORDER BY id LIMIT 1)
      RETURNING *`,
      )
      .get(claim, now + 120000, now);
    if (!row) break;
    const sub = database
      .prepare(
        "SELECT s.*,COALESCE(pref.active,'[]') active,COALESCE(pref.pending,'[]') pending FROM subscribers s LEFT JOIN subscriber_preferences pref ON pref.subscriber=s.id WHERE s.id=?",
      )
      .get(row.subscriber);
    const job =
      row.kind === "job" &&
      database
        .prepare(
          "SELECT j.id,j.title FROM jobs j JOIN job_publications p ON j.id=p.job_id WHERE p.id=? AND j.status='open' AND j.publication='published' AND p.id=(SELECT MAX(latest.id) FROM job_publications latest WHERE latest.job_id=p.job_id)",
        )
        .get(row.event);
    const verification = row.kind === "verify";
    const active: string[] = JSON.parse(String(sub?.active || "[]"));
    const pending: string[] = JSON.parse(String(sub?.pending || "[]"));
    const skip =
      !sub ||
      (verification
        ? !sub.confirmation ||
          sub.confirmation !== hash(String(row.secret)) ||
          Number(sub.requested_at) < now - 86400000
        : !sub.verified ||
          !job ||
          (active.length > 0 &&
            !active.includes(sectorName(String(job.title)))));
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
          : {
              to: String(sub.email),
              subject: "Nueva búsqueda: " + (job && job.title),
              text:
                "Se publicó una nueva búsqueda: " +
                (job && job.title) +
                ".\n" +
                base +
                "/ofertas/" +
                encodeURIComponent(String(job && job.id)) +
                "\n\nCancelar suscripción: " +
                base +
                "/api/suscripciones/baja?token=" +
                sub.unsubscribe,
            };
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
