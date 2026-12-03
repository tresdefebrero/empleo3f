import { spawn } from "node:child_process";
import { z } from "zod";
import type { Message } from "./subscriptions";

const mailbox = z
  .string()
  .email()
  .max(254)
  .regex(/^[^-\s][^\r\n]*$/);

export async function deliverWithSendmail(message: Message, id: string) {
  const from = mailbox.parse(process.env.MAIL_FROM);
  const to = mailbox.parse(message.to);
  const subject = Buffer.from(message.subject).toString("base64");
  const encoded =
    Buffer.from(message.text)
      .toString("base64")
      .match(/.{1,76}/g) || [];
  const headers = [
    "From: Empleo 3F <" + from + ">",
    "To: " + to,
    "Subject: =?UTF-8?B?" + subject + "?=",
    "Message-ID: <" + id + "@" + from.split("@")[1] + ">",
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
  ];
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
    child.stdin.end([...headers, "", ...encoded, ""].join("\r\n"));
  });
}
