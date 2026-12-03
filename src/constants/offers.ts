import type { OfferPart } from "@/types/offers/details";
import { proposalLocations } from "@/constants/proposals";

export const heading =
  /^((?:tipo de contratación|turnos|inclusión y accesibilidad|descripción del puesto|tareas del puesto|habilidades deseadas|jornada laboral|modalidad|condiciones de contratación|condiciones de la búsqueda|condiciones y requisitos principales|requisitos(?: principales)?(?: \(excluyentes\)| excluyentes)?|principales tareas(?: del puesto)?|tareas(?: principales| a desempeñar en el puesto)?|las tareas a desempeñas son|conocimientos (?:valorados|requeridos)|se valorará))\s*:\s*(.*)$/i;

export const bullet = /^[•●▪◦]\s*|^[-–]\s+/;

export const offerHeadings = {
  overview: "Descripción del puesto",
  duties: "Tareas del puesto",
  requirements: "Requisitos excluyentes",
  skills: "Habilidades deseadas",
  schedule: "Jornada laboral",
  modality: "Modalidad",
  contract: "Tipo de contratación",
  shifts: "Turnos",
  inclusion: "Inclusión y accesibilidad",
  conditions: "Condiciones de contratación",
} as const;

export const headingKinds: [OfferPart, RegExp][] = [
  ["overview", /^descripci[oó]n (?:del puesto|general)$/i],
  [
    "duties",
    /^(?:principales tareas(?: del puesto)?|tareas(?: principales| del puesto| a desempeñar en el puesto)?|las tareas a desempeñas son)$/i,
  ],
  [
    "requirements",
    /^(?:requisitos?(?: principales| obligatorios?| excluyentes?| \(excluyentes\))?|conocimientos requeridos)$/i,
  ],
  [
    "skills",
    /^(?:habilidades deseadas|conocimientos valorados|se valorar[áa])$/i,
  ],
  [
    "schedule",
    /^(?:jornada(?: laboral)?|horarios?(?: de trabajo| laboral)?)$/i,
  ],
  [
    "contract",
    /^(?:contrataci[oó]n|tipo de contrataci[oó]n|tipo de contrato)$/i,
  ],
  ["shifts", /^(?:turnos?|franjas horarias)$/i],
  ["inclusion", /^inclusi[oó]n y accesibilidad$/i],
  ["modality", /^modalidad(?: de trabajo| laboral)?$/i],
  [
    "conditions",
    /^(?:condiciones de la b[uú]squeda|condiciones y requisitos principales|condiciones de contrataci[oó]n)$/i,
  ],
];

export const otherLocality = "Otra localidad";

export const offerLocations = [...proposalLocations, "Remoto", otherLocality];

export const inclusionStatements = {
  cud: "La organización solicita difundir la vacante entre personas con Certificado Único de Discapacidad (CUD).",
  adjustments:
    "La organización puede ofrecer ajustes en el proceso de selección.",
} as const;
