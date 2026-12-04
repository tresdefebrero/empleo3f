import { officeAddress, officeEmail, officePhone, whatsapp } from "@/constants/office";
import { socials } from "@/constants/subscriptions";
import { apiTranslator } from "@/i18n/messages";
import type { BrandedMessage, Message } from "@/types/mail/message";
import { mailBaseUrl } from "../base-url";
import { escapeHtml } from "./html";

const t = apiTranslator("mail");

function footerLink(label: string, href: string) {
  return `<a href="${escapeHtml(href)}" style="color:#ffffff;text-decoration:underline">${escapeHtml(label)}</a>`;
}

export function brandedMessage({ to, subject, text, report, heading = subject, base = mailBaseUrl(), bodyHtml }: BrandedMessage): Message {
  const portal = new URL("/", base).href;
  const logo = new URL("/marca-municipal.png", portal).href;
  const brand = t("brand");
  const municipality = t("municipality");
  const office = t("office");
  const hours = t("hours");
  const networks = socials.map(([name, href]) => footerLink(name, href)).join(" · ");
  const html = `<!doctype html><html lang="${escapeHtml(t("language"))}"><body style="margin:0;background:#edf4f2;color:#213548;font:16px/1.55 Arial,sans-serif">
<table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:white">
<tr><td style="padding:22px 26px;border-bottom:4px solid #70c9bc"><a href="${escapeHtml(portal)}"><img src="${escapeHtml(logo)}" width="220" alt="${escapeHtml(municipality)}" style="display:block;max-width:100%;height:auto;border:0"></a></td></tr>
<tr><td bgcolor="#193c66" style="padding:24px 26px;color:white"><p style="margin:0 0 5px">${escapeHtml(brand)}</p><h1 style="margin:0;font-size:26px;line-height:1.25">${escapeHtml(heading)}</h1></td></tr>
<tr><td style="padding:20px 26px 30px">${bodyHtml}</td></tr>
<tr><td bgcolor="#21394e" style="padding:22px 26px;color:white"><strong>${escapeHtml(office)} · ${escapeHtml(municipality)}</strong><br>${escapeHtml(officeAddress)}<br>${escapeHtml(hours)}
<p>${footerLink(officeEmail, "mailto:" + officeEmail)}<br>${footerLink("WhatsApp · " + officePhone, whatsapp)}</p>
<p style="margin:0">${footerLink(brand, portal)}<br>${networks}</p></td></tr>
</table></body></html>`;
  const footer = [
    office + " · " + municipality, officeAddress, hours, officeEmail,
    "WhatsApp · " + officePhone, portal, ...socials.map(([name, href]) => name + ": " + href),
  ].join("\n");

  return { to, subject, report, html, text: [brand, heading, text, footer].join("\n\n") };
}
