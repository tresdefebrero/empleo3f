import { alertsHref, offersHref } from "@/constants/home-sections";

export const helpSections = ["guias", "preguntas", "glosario"] as const;

export const helpGuides = [
  { kind: "search", href: offersHref },
  { kind: "apply", href: offersHref },
  { kind: "alerts", href: alertsHref },
  { kind: "offer", href: "/propuestas/empleo" },
  { kind: "skill", href: "/propuestas/habilidad" },
  { kind: "assistant", href: "/asistente" },
] as const;

export type HelpGuideKind = (typeof helpGuides)[number]["kind"] | "cv";
