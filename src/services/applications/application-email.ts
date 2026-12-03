import { applicationEmail } from "@/services/mail/templates/application";
import { and, eq, isNull, lte, sql } from "drizzle-orm";
import { applicationEmailQueue, applications } from "@/lib/data/schema";
import { randomUUID } from "node:crypto";
import type { Database } from "@/lib/data/database";
import type { EmailRequest } from "@/schemas/applications/email-request";
import type { Message } from "@/services/mail/message";

export function setupApplicationEmail(db: Database) {
  db.$client.exec(`CREATE TABLE IF NOT EXISTS application_email_queue (
    id TEXT PRIMARY KEY, application_id TEXT NOT NULL REFERENCES applications(id), recipient TEXT NOT NULL,
    available INTEGER NOT NULL DEFAULT 0, attempts INTEGER NOT NULL DEFAULT 0, lease TEXT, sent_at TEXT
  );
  CREATE INDEX IF NOT EXISTS application_email_pending ON application_email_queue(available) WHERE sent_at IS NULL;`);
}

export function queueApplicationEmail(
  db: Database,
  id: string,
  input: EmailRequest,
) {
  return queueApplicationEmailResult(db, id, input).status;
}

export function queueApplicationEmailResult(
  db: Database,
  id: string,
  input: EmailRequest,
) {
  setupApplicationEmail(db);
  if (
    !db
      .select({ exists: sql<number>`1` })
      .from(applications)
      .where(eq(applications.id, id))
      .get()
  )
    return { status: "missing", changed: false } as const;
  const inserted = db
    .insert(applicationEmailQueue)
    .values({ id: input.requestId, application_id: id, recipient: input.to })
    .onConflictDoNothing({ target: applicationEmailQueue.id })
    .run();
  const row = db
    .select({
      application_id: applicationEmailQueue.application_id,
      recipient: applicationEmailQueue.recipient,
      sent_at: applicationEmailQueue.sent_at,
    })
    .from(applicationEmailQueue)
    .where(eq(applicationEmailQueue.id, input.requestId))
    .get()!;
  if (row.application_id !== id || row.recipient !== input.to)
    return { status: "conflict", changed: false } as const;
  return {
    status: row.sent_at ? "sent" : "queued",
    changed: inserted.changes > 0,
  } as const;
}

export async function drainApplicationEmails(
  db: Database,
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
    const next = db
      .select({ id: applicationEmailQueue.id })
      .from(applicationEmailQueue)
      .where(
        and(
          isNull(applicationEmailQueue.sent_at),
          lte(applicationEmailQueue.available, now),
        ),
      )
      .orderBy(sql`rowid`)
      .limit(1);
    const row = db
      .update(applicationEmailQueue)
      .set({
        lease,
        available: now + 300000,
        attempts: sql`${applicationEmailQueue.attempts} + 1`,
      })
      .where(eq(applicationEmailQueue.id, next))
      .returning()
      .get();
    if (!row) break;
    const leaseFilter = and(
      eq(applicationEmailQueue.id, row.id),
      eq(applicationEmailQueue.lease, lease),
    );
    try {
      const candidate = db
        .select({
          name: applications.name,
          job_title: applications.job_title,
          created_at: applications.created_at,
        })
        .from(applications)
        .where(eq(applications.id, row.application_id))
        .get()!;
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
      db.update(applicationEmailQueue)
        .set({ sent_at: sql`CURRENT_TIMESTAMP`, lease: null })
        .where(leaseFilter)
        .run();
      sent++;
    } catch {
      const retryDelay = Math.min(
        3600000,
        30000 * 2 ** Math.min(row.attempts - 1, 7),
      );
      db.update(applicationEmailQueue)
        .set({ lease: null, available: now + retryDelay })
        .where(leaseFilter)
        .run();
      failed++;
    }
  }
  return { sent, failed };
}
