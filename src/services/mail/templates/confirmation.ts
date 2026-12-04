import type { Proposal } from "@/types/proposals/contracts";
import type { Message } from "@/types/mail/message";
import { apiTranslator } from "@/i18n/messages";

import { brandedMessage } from "./branded-message";
import { escapeHtml } from "./html";

const t = apiTranslator("mail");

function confirmationMessage(to: string, url: URL, subject: string, paragraphs: string[], action: string, ignore: string): Message {
  const button = `<a href="${escapeHtml(url.href)}" style="display:inline-block;padding:12px 20px;background:#193c66;color:white;border-radius:6px;font-weight:bold;text-decoration:none">${escapeHtml(action)}</a>`;
  return brandedMessage({
    to,
    base: url.origin,
    subject,
    text: [...paragraphs, action, url.href, ignore].join("\n\n"),
    bodyHtml: paragraphs.map(text => `<p>${escapeHtml(text)}</p>`).join("") +
      `<p>${button}</p><p>${escapeHtml(ignore)}</p>`,
  });
}

export function subscriptionConfirmation({
  to,
  verified,
  sectors,
  base,
  token,
}: {
  to: string;
  verified: boolean;
  sectors: readonly string[];
  base: string;
  token: string;
}): Message {
  const url = new URL("/api/suscripciones/confirmar", base);
  url.searchParams.set("token", token);
  const subject = t(verified ? "subscription.changeSubject" : "subscription.subject");
  const selection = t("subscription.sectors", {
    sectors: sectors.length ? sectors.join(", ") : t("subscription.allSectors"),
  });
  return confirmationMessage(to, url, subject, [selection, t("subscription.action")],
    t("subscription.confirm"), t("subscription.ignore"));
}

export function proposalConfirmation({
  to,
  id,
  kind,
  base,
  token,
}: {
  to: string;
  id: string;
  kind?: Proposal["type"];
  base: string;
  token: string;
}): Message {
  const url = new URL("/propuestas/confirmar", base);
  url.searchParams.set("token", token);
  const message = kind === "primer-empleo" ? "firstJob" : "proposal";
  return confirmationMessage(to, url, t(`${message}.subject`), [t(`${message}.intro`, { id })],
    t(`${message}.confirm`), t(`${message}.ignore`));
}
