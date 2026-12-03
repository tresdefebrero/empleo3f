import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { drizzle } from "drizzle-orm/node-sqlite";
import { migrateDatabase } from "@/services/database/migrate";
import {
  queueApplicationEmail,
  queueApplicationEmailResult,
  drainApplicationEmails,
} from "../src/services/applications/application-email";
import { emailRequest } from "../src/schemas/applications/email-request";
import { formatMail } from "../src/services/mail/sendmail";

test("El informe sólo se prepara para el destinatario elegido y los reintentos conservan un único envío", async () => {
  const db = drizzle(":memory:");
  try {
    migrateDatabase(db);
    db.$client.exec(
      "INSERT INTO applications(id,job_key,job_title,name,email,phone,answers,cv,created_at) VALUES('c','test','Taller','Persona <a>','prueba@example.test','','[]',X'00','2026-12-03');",
    );
    const input = { requestId: randomUUID(), to: "rrhh@example.org" };
    assert.equal(
      emailRequest.safeParse({
        ...input,
        to: input.to + "\r\nCc: extra@example.org",
      }).success,
      false,
    );
    assert.deepEqual(queueApplicationEmailResult(db, "c", input), {
      status: "queued",
      changed: true,
    });
    assert.deepEqual(queueApplicationEmailResult(db, "c", input), {
      status: "queued",
      changed: false,
    });
    assert.equal(
      queueApplicationEmail(db, "c", { ...input, to: "otro@example.org" }),
      "conflict",
    );
    const pdf = async () => Buffer.from("%PDF-informe");
    const failed = await drainApplicationEmails(
      db,
      async () => {
        throw Error("transitorio");
      },
      pdf,
      10000,
    );
    assert.equal(failed.failed, 1);
    const ok = await drainApplicationEmails(
      db,
      async (msg, id) => {
        assert.equal(msg.to, input.to);
        assert.match(msg.html!, /Persona &lt;a&gt;/);
        assert.doesNotMatch(msg.html!, /Persona <a>/);
        const mime = formatMail(msg, id, "portal@example.org");
        assert.match(mime, /multipart\/alternative/);
        assert.match(mime, /application\/pdf/);
        assert.match(mime, /filename="postulacion.pdf"/);
        assert.ok(
          mime.includes(Buffer.from("%PDF-informe").toString("base64")),
        );
      },
      pdf,
      50000,
    );
    assert.equal(ok.sent, 1);
    assert.equal(queueApplicationEmail(db, "c", input), "sent");
    assert.equal(
      (await drainApplicationEmails(db, async () => assert.fail(), pdf)).sent,
      0,
    );
  } finally {
    db.$client.close();
  }
});
