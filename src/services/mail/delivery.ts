import { localMail } from "@/database/schema/mail/local-message";
import { localMailReports } from "@/database/schema/mail/local-report";
import type { Database } from "@/types/database/connection";
import type { Delivery } from "@/types/mail/message";
import { deliverWithSendmail } from "./sendmail";

export function mailBaseUrl() {
  const base = new URL(process.env.APP_BASE_URL || "http://localhost:3000");
  if (
    process.env.NODE_ENV === "production" &&
    (!process.env.APP_BASE_URL || base.protocol !== "https:")
  )
    throw Error("Configurá APP_BASE_URL con la URL pública HTTPS.");
  return base.origin;
}

export function mailDelivery(database: Database): Delivery {
  return async (message, id) => {
    if (process.env.MAIL_TRANSPORT === "local") {
      if (process.env.NODE_ENV === "production")
        throw Error("El correo local requiere un entorno de desarrollo.");
      if (message.report) {
        database
          .insert(localMailReports)
          .values({ id, html: message.html ?? "", pdf: message.report })
          .onConflictDoNothing({ target: localMailReports.id })
          .run();
      }
      database
        .insert(localMail)
        .values({
          id,
          recipient: message.to,
          subject: message.subject,
          body: message.text,
        })
        .onConflictDoNothing({ target: localMail.id })
        .run();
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
