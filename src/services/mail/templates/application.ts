import type { Message } from "@/types/mail/message";
import { apiTranslator } from "@/i18n/messages";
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
  return {
    to,
    subject: t("application.subject", {
      job: job.replace(/[\r\n]+/g, " ").slice(0, 120),
    }),
    report,
    text: [intro, ...fields.map(([k, v]) => k + ": " + v), attachment].join(
      "\n\n",
    ),
    html: `<!doctype html><html lang="${escapeHtml(t("language"))}"><body style="margin:0;background:#f1f5f4;font:16px/1.55 Arial,sans-serif;color:#24344a"><div style="max-width:560px;margin:24px auto;background:white;border:1px solid #d6e3df"><div style="padding:18px 28px;background:#193c66;color:white;font-weight:bold">${escapeHtml(t("brand"))}</div><div style="padding:24px 28px"><h1 style="margin:0;color:#193c66;font-size:24px">${escapeHtml(t("application.heading"))}</h1><p>${escapeHtml(intro)}</p><table cellpadding="7" style="width:100%;border-collapse:collapse;text-align:left">${fields
      .map(
        ([key, value]) =>
          `<tr><th scope="row" style="vertical-align:top;border-bottom:1px solid #dde7e6">${escapeHtml(key)}</th><td style="border-bottom:1px solid #dde7e6">${escapeHtml(value)}</td></tr>`,
      )
      .join(
        "",
      )}</table><p>${escapeHtml(attachment)}</p></div></div></body></html>`,
  };
}
