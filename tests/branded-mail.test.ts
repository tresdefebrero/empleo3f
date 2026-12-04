import assert from "node:assert/strict";
import { test } from "node:test";
import { officeAddress } from "@/constants/office";
import { formatMail } from "@/services/mail/sendmail";
import { applicationEmail } from "@/services/mail/templates/application";
import { proposalConfirmation, subscriptionConfirmation } from "@/services/mail/templates/confirmation";
import { emailCodeMessage } from "@/services/mail/templates/email-code";
import { newsletterMessage } from "@/services/mail/templates/newsletter-message";
import type { Message } from "@/types/mail/message";

test("Todos los correos incluyen la identidad municipal en las versiones HTML y texto entregadas", (t) => {
  const base = "https://empleo.example.org";
  const previousOrigin = process.env.APP_BASE_URL;
  process.env.APP_BASE_URL = base;
  t.after(() => {
    if (previousOrigin === undefined) delete process.env.APP_BASE_URL;
    else process.env.APP_BASE_URL = previousOrigin;
  });

  const to = "destinatario@example.org";
  const token = "token-de-prueba";
  const confirmation = { to, base, token };
  const newsletter = {
    to, base, jobs: [{ id: "125", title: "Recepcionista" }], unsubscribeToken: token,
  };
  const messages: Message[] = [
    emailCodeMessage(to, "025731"),
    subscriptionConfirmation({ ...confirmation, verified: false, sectors: [] }),
    subscriptionConfirmation({ ...confirmation, verified: true, sectors: ["Comercio"] }),
    ...(["empleo", "habilidad", "primer-empleo"] as const).map((kind) =>
      proposalConfirmation({ ...confirmation, kind, id: "referencia" }),
    ),
    newsletterMessage({ ...newsletter, frequency: "daily" }),
    newsletterMessage({ ...newsletter, frequency: "weekly" }),
    newsletterMessage({ ...newsletter, frequency: "weekly", example: true, unsubscribeToken: undefined }),
    applicationEmail(to, { name: "María", job: "Recepcionista", date: "2026-12-04" }, Buffer.from("%PDF-muestra")),
  ];

  for (const message of messages) {
    assert.ok(message.html, message.subject);
    assert.ok(message.html.includes(base + "/marca-municipal.png"), message.subject);
    for (const body of [message.text, message.html]) {
      assert.ok(body.includes("Oficina de Empleo"), message.subject);
      assert.ok(body.includes(officeAddress), message.subject);
    }

    const mime = formatMail(message, "prueba", "correo@example.org");
    assert.match(mime, /multipart\/alternative/);
    for (const [contentType, expected] of [["plain", message.text], ["html", message.html]]) {
      const part = mime.split("Content-Type: text/" + contentType + "; charset=UTF-8\r\n")[1];
      assert.ok(part, message.subject);
      const encoded = part.split("\r\n\r\n")[1].split("\r\n--")[0];
      assert.equal(Buffer.from(encoded, "base64").toString("utf8"), expected);
    }
  }
  const codeMessage = messages[0];
  assert.match(codeMessage.text, /025731/);
  assert.match(codeMessage.html!, /025731/);
});
