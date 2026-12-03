export const knowledgeTabs = ["guias", "preguntas", "glosario"] as const;

export const guideRoutes = [
  {
    slug: "resumen",
    href: "/admin",
    art: "search",
  },
  {
    slug: "crear-oferta",
    href: "/admin/ofertas/nueva",
    art: "offer",
  },
  {
    slug: "archivo",
    href: "/admin/ofertas/archivo",
    art: "offer",
  },
  {
    slug: "acciones-en-lote",
    href: "/admin/ofertas",
    art: "skill",
  },
  {
    slug: "revisar-postulacion",
    href: "/admin/postulaciones",
    art: "cv",
  },
  {
    slug: "compartir-postulaciones",
    href: "/admin/ofertas",
    art: "apply",
  },
  {
    slug: "evaluar-propuestas",
    href: "/admin/propuestas",
    art: "skill",
  },
  {
    slug: "boletin",
    href: "/admin/suscripciones",
    art: "alerts",
  },
  {
    slug: "historial",
    href: "/admin/historial",
    art: "search",
  },
  {
    slug: "sesiones",
    href: "/admin/perfil",
    art: "assistant",
  },
  {
    slug: "mcp",
    href: "/admin/perfil",
    art: "assistant",
  },
] as const;

export const faqGuideSlugs = [
  "revisar-postulacion",
  "evaluar-propuestas",
  "archivo",
  "boletin",
  "mcp",
] as const;
