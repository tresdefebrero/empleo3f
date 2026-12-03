import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { z } from "zod";
import type { Message } from "./subscriptions";

export const emailRequest = z
  .object({
    to: z
      .string()
      .trim()
      .max(254)
      .email()
      .regex(/^[^-\s][^\r\n]*$/),
    requestId: z.uuid(),
  })
  .strict();

export function setupApplicationEmail(db: DatabaseSync) {
  db.exec(`CREATE TABLE IF NOT EXISTS application_email_queue (
    id TEXT PRIMARY KEY, application_id TEXT NOT NULL REFERENCES applications(id), recipient TEXT NOT NULL,
    available INTEGER NOT NULL DEFAULT 0, attempts INTEGER NOT NULL DEFAULT 0, lease TEXT, sent_at TEXT
  );
  CREATE INDEX IF NOT EXISTS application_email_pending ON application_email_queue(available) WHERE sent_at IS NULL;`);
}

export function queueApplicationEmail(
  db: DatabaseSync,
  id: string,
  input: z.infer<typeof emailRequest>,
) {
  return queueApplicationEmailResult(db, id, input).status;
}

export function queueApplicationEmailResult(
  db: DatabaseSync,
  id: string,
  input: z.infer<typeof emailRequest>,
) {
  setupApplicationEmail(db);
  if (!db.prepare("SELECT 1 FROM applications WHERE id=?").get(id))
    return { status: "missing", changed: false } as const;
  const inserted = db
    .prepare(
      "INSERT INTO application_email_queue(id,application_id,recipient) VALUES(?,?,?) ON CONFLICT(id) DO NOTHING",
    )
    .run(input.requestId, id, input.to);
  const row = db
    .prepare(
      "SELECT application_id,recipient,sent_at FROM application_email_queue WHERE id=?",
    )
    .get(input.requestId)!;
  if (row.application_id !== id || row.recipient !== input.to)
    return { status: "conflict", changed: false } as const;
  return {
    status: row.sent_at ? "sent" : "queued",
    changed: inserted.changes > 0,
  } as const;
}

const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
export function applicationEmail(
  to: string,
  candidate: { name: string; job: string; date: string },
  report: Uint8Array,
): Message {
  const { name, job, date } = candidate;
  const intro =
    "El equipo de Empleo 3F te comparte una postulación para evaluar.";
  const attachment =
    "El informe adjunto reúne los datos de contacto y las respuestas del formulario. En la sección Currículum podés ver si se incorporó el archivo presentado.";
  const fields = [
    ["Puesto", job],
    ["Postulante", name],
    ["Fecha de postulación (UTC)", date],
  ];
  return {
    to,
    subject: "Postulación para " + job.replace(/[\r\n]+/g, " ").slice(0, 120),
    report,
    text: [intro, ...fields.map(([k, v]) => k + ": " + v), attachment].join(
      "\n\n",
    ),
    html:
      '<!doctype html><html lang="es"><body style="margin:0;background:#f1f5f4;font:16px/1.55 Arial,sans-serif;color:#24344a"><div style="max-width:560px;margin:24px auto;background:white;border:1px solid #d6e3df"><div style="padding:18px 28px;background:#193c66;color:white;font-weight:bold">Empleo 3F</div><div style="padding:24px 28px"><h1 style="margin:0;color:#193c66;font-size:24px">Ficha de postulación</h1><p>' +
      intro +
      '</p><table cellpadding="7" style="width:100%;border-collapse:collapse;text-align:left">' +
      fields
        .map(
          ([k, v]) =>
            '<tr><th scope="row" style="vertical-align:top;border-bottom:1px solid #dde7e6">' +
            k +
            '</th><td style="border-bottom:1px solid #dde7e6">' +
            escapeHtml(v) +
            "</td></tr>",
        )
        .join("") +
      "</table><p>" +
      attachment +
      "</p></div></div></body></html>",
  };
}

export async function drainApplicationEmails(
  db: DatabaseSync,
  send: (msg: Message, id: string) => Promise<void>,
  makePdf: (id: string) => Promise<Uint8Array>,
  now = Date.now(),
  limit = 10,
) {
  setupApplicationEmail(db);
  let sent = 0,
    failed = 0;
  for (let i = 0; i < limit; i++) {
    const lease = randomUUID();
    const row = db
      .prepare(
        `UPDATE application_email_queue SET lease=?,available=?,attempts=attempts+1
      WHERE id=(SELECT id FROM application_email_queue WHERE sent_at IS NULL AND available<=? ORDER BY rowid LIMIT 1) RETURNING *`,
      )
      .get(lease, now + 300000, now);
    if (!row) break;
    try {
      const candidate = db
        .prepare(
          "SELECT name,job_title,created_at FROM applications WHERE id=?",
        )
        .get(row.application_id)!;
      const pdf = await makePdf(String(row.application_id));
      await send(
        applicationEmail(
          String(row.recipient),
          {
            name: String(candidate.name),
            job: String(candidate.job_title),
            date: String(candidate.created_at),
          },
          pdf,
        ),
        "empleo3f-ficha-" + row.id,
      );
      db.prepare(
        "UPDATE application_email_queue SET sent_at=CURRENT_TIMESTAMP,lease=NULL WHERE id=? AND lease=?",
      ).run(row.id, lease);
      sent++;
    } catch {
      db.prepare(
        "UPDATE application_email_queue SET lease=NULL,available=? WHERE id=? AND lease=?",
      ).run(
        now +
          Math.min(3600000, 30000 * 2 ** Math.min(Number(row.attempts) - 1, 7)),
        row.id,
        lease,
      );
      failed++;
    }
  }
  return { sent, failed };
}
