export const adminSections = {
  "/admin": "resumen",
  "/admin/ofertas": "ofertas",
  "/admin/ofertas/archivo": "archivo",
  "/admin/ofertas/nueva": "ofertas",
  "/admin/postulaciones": "postulaciones",
  "/admin/propuestas": "propuestas",
  "/admin/suscripciones": "suscripciones",
  "/admin/historial": "historial",
} as const;

export type Section = (typeof adminSections)[keyof typeof adminSections];

export function adminSection(path: string): Section | undefined {
  if (Object.hasOwn(adminSections, path))
    return adminSections[path as keyof typeof adminSections];
  return /^\/admin\/(ofertas|propuestas|historial)\/[^/]+$/.exec(path)?.[1] as
    Section | undefined;
}

export type AccessIntent =
  | { action: "navigation.open" | "search.run"; id: Section }
  | { action: "applications.open" | "application.link_copy"; id: string };

// The caller can only choose an existing section or record. Free text and URLs
// must never become part of an audit entry.
export function validAccessIntent(value: unknown): value is AccessIntent {
  if (!value || typeof value !== "object") return false;
  const { action, id } = value as Record<string, unknown>;
  if (typeof id !== "string") return false;
  if (action === "navigation.open" || action === "search.run")
    return Object.values(adminSections).some((section) => section === id);
  return (
    (action === "applications.open" || action === "application.link_copy") &&
    id.length > 0 &&
    id.length <= 200
  );
}
