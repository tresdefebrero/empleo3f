import type { Message } from "./subscriptions";
import { sectorName } from "../lib/job-sectors";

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
        "/api/suscripciones/baja?" +
          new URLSearchParams({ token: unsubscribeToken }),
        origin,
      ).href
    : "";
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
    footer,
    ...(unsubscribe ? ["Cancelar suscripción: " + unsubscribe] : []),
  ].join("\n\n");
  const html =
    '<!doctype html><html lang="es-AR"><body style="margin:0;background:#f1f5f4;color:#213548;font:16px/1.55 Arial,sans-serif"><div style="max-width:590px;margin:24px auto;background:#fff;border:1px solid #d4dfdf"><div style="padding:16px 26px;background:#193c66;color:white;font-weight:bold">Empleo 3F · Tres de Febrero</div><div style="padding:22px 26px"><h1 style="margin:0;color:#193c66;font-size:25px">' +
    heading +
    "</h1><p>" +
    intro +
    '</p><ul style="padding:0;list-style:none">' +
    items
      .map(
        (item) =>
          '<li style="border-top:1px solid #dae4e1;padding:14px 0"><a style="color:#193c66;font-size:17px;font-weight:bold" href="' +
          escaped(item.href) +
          '">' +
          escaped(item.title) +
          '</a><br><span style="color:#526575;font-size:14px">' +
          escaped(item.detail) +
          "</span></li>",
      )
      .join("") +
    '</ul><a href="' +
    escaped(overview) +
    '" style="display:inline-block;padding:10px 18px;background:#193c66;color:white;text-decoration:none;border-radius:8px">Ver todas las ofertas</a></div><div style="padding:14px 26px;background:#e9f3f0;font-size:13px">' +
    footer +
    (unsubscribe
      ? ' <a style="color:#193c66" href="' +
        escaped(unsubscribe) +
        '">Cancelar suscripción</a>.'
      : "") +
    "</div></div></body></html>";
  return {
    to,
    subject: (example ? "Ejemplo · " : "") + heading + " · " + total,
    text,
    html,
  };
}
