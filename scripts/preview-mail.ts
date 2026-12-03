import { db } from "../src/lib/db";
import { deliverQueuedMail } from "../src/services/mail-worker";

async function showMailbox() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (
    !email ||
    process.env.MAIL_TRANSPORT !== "local" ||
    process.env.NODE_ENV === "production"
  ) {
    throw new Error(
      "Usá npm run mail:preview -- correo@ejemplo.com con MAIL_TRANSPORT=local en desarrollo.",
    );
  }
  const database = db();
  await deliverQueuedMail(database);
  const messages = database
    .prepare(
      "SELECT subject, body FROM local_mail WHERE recipient = ? ORDER BY rowid DESC LIMIT 3",
    )
    .all(email);
  if (!messages.length)
    console.log("Todavía no hay mensajes de prueba para ese correo.");
  for (const message of messages)
    console.log("%s\n%s\n", message.subject, message.body);
}
showMailbox().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
