export const sections = ["guias", "preguntas", "glosario"] as const;

export const guideStyles = [
  { kind: "search", stripe: "border-b-[#66afab]" },
  { kind: "apply", stripe: "border-b-[#edaf54]" },
  { kind: "alerts", stripe: "border-b-[#7ab4d0]" },
  { kind: "offer", stripe: "border-b-[#e58d78]" },
  { kind: "skill", stripe: "border-b-[#aaa0c3]" },
  { kind: "assistant", stripe: "border-b-[#8fae72]" },
] as const;

export const cvStyle = { kind: "cv", stripe: "border-b-[#66afab]" } as const;

export const destinations = [
  "/ofertas",
  "/ofertas",
  "/alertas",
  "/propuestas/empleo",
  "/propuestas/habilidad",
  "/asistente",
];
