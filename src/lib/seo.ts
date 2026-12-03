import type { Metadata } from "next";

export const publicOrigin = "https://empleo3f.vacainteligente.com";
export const absolute = (path: string) => new URL(path, publicOrigin).href;

export const publicPages = {
  "/": ["Ofertas de trabajo en Tres de Febrero", "Buscá empleo por puesto y localidad, postulate y recibí alertas de la Oficina de Empleo de Tres de Febrero."],
  "/ofertas": ["Ofertas de empleo", "Explorá las búsquedas laborales de Tres de Febrero. Consultá tareas, requisitos y horarios para elegir dónde postularte."],
  "/alertas": ["Alertas de empleo", "Elegí los sectores que te interesan y recibí por correo las nuevas búsquedas laborales."],
  "/asistente": ["Asistente de empleo", "Consultá por ofertas, requisitos, postulaciones y atención de la Oficina de Empleo de Tres de Febrero."],
  "/ayuda": ["Ayuda del portal", "Guías paso a paso para buscar empleo, presentar propuestas y recibir alertas. Consultá las preguntas frecuentes y el glosario."],
  "/propuestas/empleo": ["Proponé una oferta de empleo", "Presentá un puesto de tu organización para que la Oficina de Empleo de Tres de Febrero revise la propuesta."],
  "/propuestas/habilidad": ["Ofrecé tu habilidad", "Proponé un oficio, un servicio o un taller para la comunidad de Tres de Febrero."],
} as const;

export function pageMetadata(path: string, title: string, description: string, indexable = true, revision?: number): Metadata {
  const url = absolute(path);
  const image = absolute("/social" + (path === "/" ? "/inicio" : path) + ".png" + (revision === undefined ? "" : "?v=" + revision));
  const alt = title + " · Empleo 3F, Tres de Febrero";
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: { index: indexable, follow: true, ...(indexable && { "max-image-preview": "large" }) },
    openGraph: { type: "website", siteName: "Empleo 3F", locale: "es_AR", url, title, description, images: [{ url: image, secureUrl: image, type: "image/png", width: 1200, height: 630, alt }] },
    twitter: { card: "summary_large_image", title, description, images: [{ url: image, alt }] },
  };
}
export function sectionMetadata(path: keyof typeof publicPages) {
  const [title, description] = publicPages[path];
  return pageMetadata(path, title, description);
}
