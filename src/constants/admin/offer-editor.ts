export const offerEditorSteps = ["details", "questions"] as const;

export const narrativeFields = ["overview", "duties"] as const;

export const skillPresets = [
  "Trabajo en equipo",
  "Comunicación",
  "Atención al cliente",
  "Manejo de herramientas informáticas",
  "Organización y planificación",
];

export const questionPresets = [
  { key: "locality", type: "select" },
  { key: "birthday", type: "date" },
  { key: "dni", type: "text" },
  { key: "disability", type: "radio" },
  { key: "experience", type: "textarea" },
] as const;

export const modalities = ["Presencial", "Híbrida", "Remota"] as const;
export const contractTerms = [
  "Por tiempo indeterminado",
  "A plazo fijo",
  "Eventual",
  "Por temporada",
  "Pasantía",
] as const;
