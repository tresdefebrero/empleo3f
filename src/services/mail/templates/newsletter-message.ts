import { offersHref } from "@/constants/home-sections";
import { apiTranslator } from "@/i18n/messages";
import { escapeHtml as escaped } from "./html";
import { officeAddress } from "@/constants/office";
import { socials } from "@/constants/subscriptions";

import type { Message } from "@/services/mail/message";
import { sectorName } from "@/lib/offers/job-sectors";

type Newsletter = {
  to: string;
  frequency: "daily" | "weekly";
  jobs: { id: string; title: string; location?: string }[];
  base: string;
  unsubscribeToken?: string;
  example?: boolean;
};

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
  const hours = t("hours");
  const employmentOffice = t("office");
  const allOffers = t("newsletter.allOffers");
  const items = jobs.map((job) => ({
    title: job.title,
    detail: [sectorName(job.title), job.location?.trim()]
      .filter(Boolean)
      .join(" · "),
    href: new URL("/ofertas/" + encodeURIComponent(job.id), origin).href,
  }));
  const footer = t(example ? "newsletter.exampleFooter" : "newsletter.footer");
  const text = [
    heading,
    intro,
    ...items.map((item) => [item.title, item.detail, item.href].join("\n")),
    allOffers + ": " + overview,
    employmentOffice + " · " + t("municipality"),
    officeAddress + "\n" + hours,
    socials.map(([label, url]) => label + ": " + url).join("\n"),
    footer,
    unsubscribeLabel + ": " + unsubscribeHref,
  ].join("\n\n");
  const logo = escaped(new URL("/marca-municipal.png", origin).href);
  const socialLinks = socials
    .map(
      ([label, url]) =>
        `<a href="${escaped(url)}" style="color:white;text-decoration:underline;display:inline-block;padding:4px 7px 4px 0">${escaped(label)}</a>`,
    )
    .join(" ");
  const listings = items
    .map(
      (item) =>
        `<tr><td style="border-bottom:1px solid #d7e1e1;padding:17px 0"><a href="${escaped(item.href)}" style="color:#183e67;font-weight:bold;font-size:18px">${escaped(item.title)}</a><br><span style="color:#43596b">${escaped(item.detail)}</span></td></tr>`,
    )
    .join("");
  const html = `<!doctype html><html lang="${escaped(t("language"))}"><body style="margin:0;background:#edf4f2;color:#213548;font:16px/1.55 Arial,sans-serif">
    <table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:white">
      <tr><td style="padding:22px 26px;border-bottom:4px solid #70c9bc"><img src="${logo}" width="220" alt="${escaped(t("municipality"))}" style="display:block;max-width:100%;height:auto"></td></tr>
      <tr><td bgcolor="#193c66" style="padding:24px 26px;color:white"><p style="margin:0 0 5px">${escaped(t("brand"))}</p><h1 style="margin:0;font-size:29px;line-height:1.2">${escaped(heading)}</h1></td></tr>
      <tr><td style="padding:20px 26px 30px"><p style="margin:0">${escaped(intro)}</p><table role="presentation" width="100%" cellspacing="0" cellpadding="0">${listings}</table><p style="margin:22px 0 0"><a href="${escaped(overview)}" style="color:#193c66;font-weight:bold">${escaped(allOffers)}</a></p></td></tr>
      <tr><td bgcolor="#21394e" style="padding:22px 26px;color:white"><strong>${escaped(employmentOffice)}</strong><br>${escaped(officeAddress)}<br>${escaped(hours)}<p style="margin:14px 0 0">${socialLinks}</p></td></tr>
      <tr><td style="padding:16px 26px;font-size:14px">${escaped(footer)} <a href="${escaped(unsubscribeHref)}" style="color:#193c66;font-weight:bold">${escaped(unsubscribeLabel)}</a></td></tr>
    </table></body></html>`;
  return {
    to,
    subject: t(example ? "newsletter.exampleSubject" : "newsletter.subject", {
      heading,
      total,
    }),
    text,
    html,
  };
}
