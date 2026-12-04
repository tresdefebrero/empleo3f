import { emailCodeMinutes } from "@/constants/auth/email-otp";
import { apiTranslator } from "@/i18n/messages";
import type { Message } from "@/types/mail/message";
import { brandedMessage } from "./branded-message";
import { escapeHtml } from "./html";

const t = apiTranslator("mail");

export function emailCodeMessage(to: string, code: string): Message {
  const intro = t("municipalCode.intro");
  const reminder = t("municipalCode.reminder", { minutes: emailCodeMinutes });
  return brandedMessage({
    to,
    subject: t("municipalCode.subject"),
    heading: t("municipalCode.heading"),
    text: [intro, code, reminder].join("\n\n"),
    bodyHtml: `<p style="margin-top:0">${escapeHtml(intro)}</p>
      <p style="display:inline-block;margin:0;padding:12px 18px;background:#edf4f2;color:#193c66;font:700 30px/1.2 monospace;letter-spacing:4px">${escapeHtml(code)}</p>
      <p>${escapeHtml(reminder)}</p>`,
  });
}
