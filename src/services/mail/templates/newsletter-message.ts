import type { Message } from "@/types/mail/message";
import type { Newsletter } from "@/types/subscriptions/newsletter";
import { offersHref } from "@/constants/home-sections";
import { apiTranslator } from "@/i18n/messages";
import { escapeHtml as escaped } from "./html";
import { brandedMessage } from "./branded-message";

import { sectorName } from "@/lib/offers/job-sectors";
import { publicOfferPath } from "@/lib/offers/public-paths";

const t = apiTranslator("mail");

export function newsletterMessage({
  to,
  frequency,
  jobs,
  base,
  unsubscribeToken,
  example,
}: Newsletter): Message {
  if (!jobs.length) throw new Error("El boletín requiere al menos una oferta.");
  if (!example && !unsubscribeToken)
    throw new Error("Falta el enlace de baja.");
  const origin = new URL(base).origin;
  const overview = new URL(offersHref, origin).href;
  const unsubscribe = unsubscribeToken
    ? new URL(
        "/alertas/baja?" + new URLSearchParams({ token: unsubscribeToken }),
        origin,
      ).href
    : "";
  const unsubscribeHref =
    unsubscribe || new URL("/alertas/baja?ejemplo=1", origin).href;
  const unsubscribeLabel = t(
    example ? "newsletter.exampleUnsubscribe" : "newsletter.unsubscribe",
  );
  const heading = t(
    frequency === "daily" ? "newsletter.daily" : "newsletter.weekly",
  );
  const total = t("newsletter.total", { count: jobs.length });
  const intro = t(example ? "newsletter.exampleIntro" : "newsletter.intro");
  const allOffers = t("newsletter.allOffers");
  const items = jobs.map((job) => ({
    title: job.title,
    detail: [sectorName(job.title), job.location?.trim()]
      .filter(Boolean)
      .join(" · "),
    href: new URL(publicOfferPath(job), origin).href,
  }));
  const footer = t(example ? "newsletter.exampleFooter" : "newsletter.footer");
  const text = [
    intro,
    ...items.map((item) => [item.title, item.detail, item.href].join("\n")),
    allOffers + ": " + overview,
    footer,
    unsubscribeLabel + ": " + unsubscribeHref,
  ].join("\n\n");
  const listings = items
    .map(
      (item) =>
        `<tr><td style="border-bottom:1px solid #d7e1e1;padding:17px 0"><a href="${escaped(item.href)}" style="color:#183e67;font-weight:bold;font-size:18px">${escaped(item.title)}</a><br><span style="color:#43596b">${escaped(item.detail)}</span></td></tr>`,
    )
    .join("");
  const bodyHtml = `<p style="margin:0">${escaped(intro)}</p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">${listings}</table>
    <p style="margin:22px 0"><a href="${escaped(overview)}" style="color:#193c66;font-weight:bold">${escaped(allOffers)}</a></p>
    <p style="margin:0;font-size:14px">${escaped(footer)} <a href="${escaped(unsubscribeHref)}" style="color:#193c66;font-weight:bold">${escaped(unsubscribeLabel)}</a></p>`;
  return brandedMessage({
    to,
    subject: t(example ? "newsletter.exampleSubject" : "newsletter.subject", {
      heading,
      total,
    }),
    base: origin,
    heading,
    text,
    bodyHtml,
  });
}
