import { randomUUID } from "node:crypto";
import { spawn } from "node:child_process";
import { z } from "zod";
import type { Message } from "@/services/mail/message";

const mailbox = z
  .string()
  .email()
  .max(254)
  .regex(/^[^-\s][^\r\n]*$/);

function base64(data: string | Uint8Array) {
  return (
    Buffer.from(data)
      .toString("base64")
      .match(/.{1,76}/g)
      ?.join("\r\n") ?? ""
  );
}

export function formatMail(message: Message, id: string, sender: string) {
  const from = mailbox.parse(sender);
  const to = mailbox.parse(message.to);
  const subject = Buffer.from(message.subject).toString("base64");
  const headers = [
    "From: Empleo 3F <" + from + ">",
    "To: " + to,
    "Subject: =?UTF-8?B?" + subject + "?=",
    "Message-ID: <" + id + "@" + from.split("@")[1] + ">",
    "MIME-Version: 1.0",
  ];
  const plain = [
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    base64(message.text),
  ];
  if (!message.html && !message.report)
    return [...headers, ...plain, ""].join("\r\n");
  const alt = "alt-" + randomUUID();
  const alternatives = [
    'Content-Type: multipart/alternative; boundary="' + alt + '"',
    "",
    "--" + alt,
    ...plain,
    "--" + alt,
    "Content-Type: text/html; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    base64(message.html ?? ""),
    "--" + alt + "--",
  ];
  if (!message.report) return [...headers, ...alternatives, ""].join("\r\n");
  const mixed = "mixed-" + randomUUID();
  return [
    ...headers,
    'Content-Type: multipart/mixed; boundary="' + mixed + '"',
    "",
    "--" + mixed,
    ...alternatives,
    "--" + mixed,
    'Content-Type: application/pdf; name="postulacion.pdf"',
    'Content-Disposition: attachment; filename="postulacion.pdf"',
    "Content-Transfer-Encoding: base64",
    "",
    base64(message.report),
    "--" + mixed + "--",
    "",
  ].join("\r\n");
}

export async function deliverWithSendmail(message: Message, id: string) {
  const from = mailbox.parse(process.env.MAIL_FROM),
    to = mailbox.parse(message.to);
  const mime = formatMail(message, id, from);
  await new Promise<void>((resolve, reject) => {
    const child = spawn("/usr/sbin/sendmail", ["-i", "-f", from, "--", to], {
      stdio: ["pipe", "ignore", "ignore"],
      timeout: 20000,
    });
    child.on("error", reject);
    child.stdin.on("error", reject);
    child.on("close", (code) =>
      code === 0 ? resolve() : reject(new Error("Falló la entrega de correo.")),
    );
    child.stdin.end(mime);
  });
}
