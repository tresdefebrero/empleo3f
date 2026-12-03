import { proposalLocations } from "@/constants/proposals";

export const narrativeFields = ["overview", "duties"] as const;

export const hints = {
  overview: "Presentá la búsqueda y el contexto del puesto.",
  duties: "Indicá las tareas principales de una jornada habitual.",
};

export const skillPresets = [
  "Trabajo en equipo",
  "Comunicación",
  "Atención al cliente",
  "Manejo de herramientas informáticas",
  "Organización y planificación",
];

export const typeLabels: Record<string, string> = {
  text: "Texto breve",
  textarea: "Texto extenso",
  email: "Correo",
  tel: "Teléfono",
  url: "Enlace",
  number: "Número",
  date: "Fecha",
  select: "Lista",
  radio: "Una opción",
  multiselect: "Varias opciones",
  checkbox: "Casilla de aceptación",
  file: "CV en PDF",
};

export type DraftField = {
  label: string;
  type: string;
  required: boolean;
  choices: string;
};

export const presets: DraftField[] = [
  {
    label: "Localidad de residencia",
    type: "select",
    choices: [...proposalLocations, "Otra localidad"].join("\n"),
    required: false,
  },
  { label: "Fecha de nacimiento", type: "date", choices: "", required: false },
  { label: "DNI", type: "text", choices: "", required: false },
  {
    label: "¿Cuenta con CUD?",
    type: "radio",
    choices: "Sí\nNo\nPrefiero no responder",
    required: false,
  },
  {
    label: "Experiencia relacionada con el puesto",
    type: "textarea",
    choices: "",
    required: false,
  },
];
