export const publicOrigin = new URL(
  process.env.APP_BASE_URL || "https://empleo3f.vacainteligente.com",
).origin;

export function allowsIndexing(origin: string, host: string | null) {
  const url = new URL(origin);
  return (
    url.protocol === "https:" &&
    host?.toLowerCase() === url.host &&
    (url.hostname === "tresdefebrero.gob.ar" ||
      url.hostname.endsWith(".tresdefebrero.gob.ar"))
  );
}
export const absolute = (path: string) => new URL(path, publicOrigin).href;

export const publicPages = {
  "/": "home",
  "/ofertas": "offers",
  "/alertas": "alerts",
  "/asistente": "assistant",
  "/ayuda": "help",
  "/ayuda/cv": "cv",
  "/propuestas/empleo": "jobProposal",
  "/propuestas/habilidad": "skillProposal",
} as const;
