import type { Message } from "./subscriptions";
import { sectorName } from "../lib/job-sectors";

const officeAddress = "Juan Bautista Alberdi 4840, tercer piso, Caseros, Tres de Febrero";
const hours = "Lunes a viernes de 9:30 a 13:30";
const socials = [
  ["Facebook", "https://www.facebook.com/MunicipalidadTresdeFebrero"],
  ["Instagram", "https://www.instagram.com/municipalidad3f/"],
  ["X", "https://x.com/municipalidad3f"],
  ["YouTube", "https://www.youtube.com/channel/UCtC87pol4_f0FZPoQz1GFwA"],
  ["LinkedIn", "https://www.linkedin.com/company/municipalidad3f/"],
] as const;

type Newsletter = {
  to: string;
  frequency: "daily" | "weekly";
  jobs: { id: string; title: string; location?: string }[];
  base: string;
  unsubscribeToken?: string;
  example?: boolean;
};

const escaped = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ]!,
  );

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
  const overview = new URL("/#ofertas", origin).href;
  const unsubscribe = unsubscribeToken
    ? new URL(
        "/alertas/baja?" +
          new URLSearchParams({ token: unsubscribeToken }),
        origin,
      ).href
    : "";
  const unsubscribeHref = unsubscribe || new URL("/alertas/baja?ejemplo=1", origin).href;
  const unsubscribeLabel = example ? "Ver ejemplo de baja" : "Cancelar mi suscripción";
  const heading =
    frequency === "daily"
      ? "Boletín diario de empleo"
      : "Boletín semanal de empleo";
  const total = jobs.length + (jobs.length === 1 ? " oferta" : " ofertas");
  const intro = example
    ? "Esta edición de ejemplo muestra una selección de ofertas vigentes del portal."
    : "Estas son las nuevas búsquedas que coinciden con tus preferencias.";
  const items = jobs.map((job) => ({
    title: job.title,
    detail: [sectorName(job.title), job.location?.trim()]
      .filter(Boolean)
      .join(" · "),
    href: new URL("/ofertas/" + encodeURIComponent(job.id), origin).href,
  }));
  const footer = example
    ? "Este ejemplo no te suscribe a las alertas."
    : "Recibís este boletín porque confirmaste tus alertas de empleo.";
  const text = [
    heading,
    intro,
    ...items.map((item) => [item.title, item.detail, item.href].join("\n")),
    "Ver todas las ofertas: " + overview,
    "Oficina de Empleo · Municipalidad de Tres de Febrero",
    officeAddress + "\n" + hours,
    socials.map(([label, url]) => label + ": " + url).join("\n"),
    footer,
    unsubscribeLabel + ": " + unsubscribeHref,
  ].join("\n\n");
  const logo = escaped(new URL("/marca-municipal.png", origin).href);
  const socialLinks = socials.map(([label, url]) =>
    `<a href="${url}" style="color:white;text-decoration:underline;display:inline-block;padding:4px 7px 4px 0">${label}</a>`
  ).join(" ");
  const listings = items.map(item =>
    `<tr><td style="border-bottom:1px solid #d7e1e1;padding:17px 0"><a href="${escaped(item.href)}" style="color:#183e67;font-weight:bold;font-size:18px">${escaped(item.title)}</a><br><span style="color:#43596b">${escaped(item.detail)}</span></td></tr>`
  ).join("");
  const html = `<!doctype html><html lang="es-AR"><body style="margin:0;background:#edf4f2;color:#213548;font:16px/1.55 Arial,sans-serif">
    <table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:white">
      <tr><td style="padding:22px 26px;border-bottom:4px solid #70c9bc"><img src="${logo}" width="220" alt="Municipalidad de Tres de Febrero" style="display:block;max-width:100%;height:auto"></td></tr>
      <tr><td bgcolor="#193c66" style="padding:24px 26px;color:white"><p style="margin:0 0 5px">Empleo 3F</p><h1 style="margin:0;font-size:29px;line-height:1.2">${heading}</h1></td></tr>
      <tr><td style="padding:20px 26px 30px"><p style="margin:0">${intro}</p><table role="presentation" width="100%" cellspacing="0" cellpadding="0">${listings}</table><p style="margin:22px 0 0"><a href="${escaped(overview)}" style="color:#193c66;font-weight:bold">Ver todas las ofertas</a></p></td></tr>
      <tr><td bgcolor="#21394e" style="padding:22px 26px;color:white"><strong>Oficina de Empleo</strong><br>${officeAddress}<br>${hours}<p style="margin:14px 0 0">${socialLinks}</p></td></tr>
      <tr><td style="padding:16px 26px;font-size:14px">${footer} <a href="${escaped(unsubscribeHref)}" style="color:#193c66;font-weight:bold">${unsubscribeLabel}</a></td></tr>
    </table></body></html>`;
  return {
    to,
    subject: (example ? "Ejemplo · " : "") + heading + " · " + total,
    text,
    html,
  };
}
