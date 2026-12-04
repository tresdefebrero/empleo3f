import type { Message } from "@/types/mail/message";
import { apiTranslator } from "@/i18n/messages";
import { brandedMessage } from "./branded-message";
import { escapeHtml } from "./html";

const t = apiTranslator("mail");

export function applicationEmail(
  to: string,
  candidate: { name: string; job: string; date: string },
  report: Uint8Array,
): Message {
  const { name, job, date } = candidate;
  const intro = t("application.intro");
  const attachment = t("application.attachment");
  const fields = [
    [t("application.job"), job],
    [t("application.candidate"), name],
    [t("application.date"), date],
  ];
  const rows = fields.map(([key, value]) =>
    `<tr><th scope="row" style="vertical-align:top;border-bottom:1px solid #dde7e6">${escapeHtml(key)}</th><td style="border-bottom:1px solid #dde7e6">${escapeHtml(value)}</td></tr>`
  ).join("");
  return brandedMessage({
    to,
    subject: t("application.subject", {
      job: job.replace(/[\r\n]+/g, " ").slice(0, 120),
    }),
    heading: t("application.heading"),
    report,
    text: [intro, ...fields.map(([k, v]) => k + ": " + v), attachment].join("\n\n"),
    bodyHtml: `<p style="margin-top:0">${escapeHtml(intro)}</p>
      <table cellpadding="7" style="width:100%;border-collapse:collapse;text-align:left">${rows}</table>
      <p>${escapeHtml(attachment)}</p>`,
  });
}
