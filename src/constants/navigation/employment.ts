const municipality = "https://www.tresdefebrero.gov.ar/empleo3f/";

export const employerLinks = {
  firstJob: "https://docs.google.com/forms/d/e/1FAIpQLSeDwBVb1QJ8dZoQQQY8LUSKxwNZ7EaBCoEEIJoulhCIkx4ayA/viewform",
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

function externalLink(key: keyof typeof employerLinks) {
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
    links: (["firstJob", "talent", "pil", "rifl", "training"] as const).map(externalLink),
  },
  {
    title: "resources",
    links: (["national", "mi3f", "incentive", "law", "advice"] as const).map(externalLink),
  },
] as const;
