export const firstJobForm = "https://docs.google.com/forms/d/e/1FAIpQLSeDwBVb1QJ8dZoQQQY8LUSKxwNZ7EaBCoEEIJoulhCIkx4ayA/viewform";
const municipality = "https://www.tresdefebrero.gov.ar/empleo3f/";

export const employmentLinkGroups = [
  { title: "local", links: [
    ["vacancy", "/propuestas/empleo"], ["skill", "/propuestas/habilidad"],
    ["help", "/ayuda"], ["cv", "/ayuda/cv"],
  ] },
  { title: "programs", links: [
    ["firstJob", firstJobForm], ["talent", municipality + "#talento"],
    ["pil", municipality + "#insercion"], ["rifl", municipality + "#incentivo"],
    ["training", municipality + "#entrenamiento"],
  ] },
  { title: "resources", links: [
    ["national", "https://portalempleo.gob.ar/portada"], ["mi3f", "https://mi3f.tresdefebrero.gob.ar/"],
    ["incentive", municipality + "#ordenanza"], ["law", municipality + "#ley"],
    ["advice", municipality + "#asesoria"],
  ] },
] as const;
