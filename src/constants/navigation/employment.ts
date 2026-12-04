const municipality = "https://www.tresdefebrero.gov.ar/empleo3f/";

export const employerLinks = {
  firstJob: "/mi-primer-empleo",
  talent: municipality + "#talento",
  pil: municipality + "#insercion",
  rifl: municipality + "#incentivo",
  training: municipality + "#entrenamiento",
  incentive: municipality + "#ordenanza",
  law: municipality + "#ley",
  advice: municipality + "#asesoria",
  national: "https://portalempleo.gob.ar/portada",
  mi3f: "https://mi3f.tresdefebrero.gob.ar/",
} as const;

function programLink(key: keyof typeof employerLinks) {
  return [key, employerLinks[key]] as const;
}

export const employmentLinkGroups = [
  {
    title: "local",
    links: [
      ["employers", "/empleadores"],
      ["vacancy", "/propuestas/empleo"],
      ["skill", "/propuestas/habilidad"],
      ["help", "/ayuda"],
      ["cv", "/ayuda/cv"],
    ],
  },
  {
    title: "programs",
    links: (["firstJob", "talent", "pil", "rifl", "training"] as const).map(programLink),
  },
  {
    title: "resources",
    links: (["national", "mi3f", "incentive", "law", "advice"] as const).map(programLink),
  },
] as const;
