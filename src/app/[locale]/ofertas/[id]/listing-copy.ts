export type ListingSection = {
  title: string;
  id: string;
  lines: { text: string; bullet: boolean }[];
};

// Sólo reconocemos rótulos que aparecen en las convocatorias. El resto del texto conserva su orden.
const heading =
  /^((?:tipo de contratación|turnos|inclusión y accesibilidad|descripción del puesto|tareas del puesto|habilidades deseadas|jornada laboral|modalidad|condiciones de contratación|condiciones de la búsqueda|condiciones y requisitos principales|requisitos(?: principales)?(?: \(excluyentes\)| excluyentes)?|principales tareas(?: del puesto)?|tareas(?: principales| a desempeñar en el puesto)?|las tareas a desempeñas son|conocimientos (?:valorados|requeridos)|se valorará))\s*:\s*(.*)$/i;
const bullet = /^[•●▪◦]\s*|^[-–]\s+/;

export function listingCopy(description: string) {
  const lines = description
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const first = lines[0] || "";
  const hasIntro =
    first.length > 0 && !heading.test(first) && !bullet.test(first);
  let intro = hasIntro ? lines.shift()! : "";
  if (intro.length > 330) {
    const sentence = intro.match(/^(.{50,330}?[.!?])\s+([\s\S]+)$/);
    if (sentence) {
      intro = sentence[1];
      lines.unshift(sentence[2]);
    } else {
      lines.unshift(intro);
      intro = "";
    }
  }
  const sections: ListingSection[] = [];
  let section: ListingSection | undefined;
  const start = (title: string) => {
    section = { title, id: "detalle-" + (sections.length + 1), lines: [] };
    sections.push(section);
  };
  for (const line of lines) {
    const match = line.match(heading);
    if (match) {
      if (section?.title !== match[1]) start(match[1]);
      if (match[2]) section!.lines.push({ text: match[2], bullet: false });
      continue;
    }
    // Las notas de privacidad y cierre de inscripción no son tareas ni condiciones laborales.
    if (
      /^(La información proporcionada|Los datos brindados|Si cumplís con los requisitos)/i.test(
        line,
      ) &&
      section?.title !== "Sobre la convocatoria"
    )
      start("Sobre la convocatoria");
    if (
      /^(No es requisito|Se valorarán|Se valorará|También podrán postularse)/i.test(
        line,
      ) &&
      section?.title !== "Perfil buscado"
    )
      start("Perfil buscado");
    if (!section) start("Descripción");
    section!.lines.push({
      text: line.replace(bullet, ""),
      bullet: bullet.test(line),
    });
  }
  return { intro, sections };
}
