type DirectorySource = { location: string; description: string; title: string };

function clean(value: string) {
  return value
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.;,]+$/, "")
    .trim();
}
function known(value: string) {
  const text = clean(value);
  return /^(?:sin (?:especificar|informaci[oó]n|datos|definir)|no (?:especificad[oa]|informad[oa]|indicad[oa]|aplica)|a (?:definir|confirmar|convenir)|n\/?a|[-—–]+)$/i.test(
    text,
  )
    ? ""
    : text;
}
function firstCapital(value: string) {
  return value.charAt(0).toLocaleUpperCase("es-AR") + value.slice(1);
}
function locationFact(location: string, text: string) {
  const stored = known(location);
  if (stored && !/^remot[oa]$/i.test(stored)) return stored;
  const explicit = text.match(
    /(?:^|\n)\s*(?:[•-]\s*)?(?:lugar de trabajo|zona de trabajo|ubicaci[oó]n del puesto)\s*:\s*([^\n.;]+)/i,
  );
  if (explicit) return known(explicit[1].split(/,\s*(?:con |de lunes)/i)[0]);
  // The source also uses «17:00 HS en San Martin» on a production vacancy.
  // Restrict unlabelled geographic matches to actual workplace phrases, never residence or recruiting office.
  const embedded = text.match(
    /(?:[Ee]mpresa (?:[\p{L} ]{0,45} )?ubicad[ao] en|(?:[Pp]uesto (?:es para desempeñarse|se desarrollar[aá])|[Tt]rabajar) (?:de manera presencial )?en (?:la (?:localidad|zona) de )?|[Ee]mpresa [^.!?\n]{0,80}\b\d{1,2}:\d{2}\s*[hH][sS]?\.? en)\s*([\p{Lu}][\p{L}-]*(?:[ ]+(?:(?:de|del|la|y) )?[\p{Lu}][\p{L}-]*)*)/u,
  );
  return embedded
    ? clean(embedded[1]).replace(/^San Martin$/i, "San Martín")
    : "";
}

function workSchedule(description: string) {
  // Some sources wrap the shift onto the next line, including after a blank line.
  const joined = description
    .replace(/(jornada laboral (?:de|ser[aá] de))\s*\n\s*/gi, "$1 ")
    .replace(
      /(\b(?:puesto|trabajar|desempeñarse)[^\n]*?,)\s*\n\s*((?:de )?(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bados?|domingos?))/gi,
      "$1 $2",
    );
  const lines = joined.split(/\r?\n/).map(clean).filter(Boolean);
  for (const line of lines) {
    const labeled = line.match(
      /(?:^|[•-]\s*|[. ](?:una |con )?)(?:jornadas? (?:laboral(?:es)?|de trabajo)|jornada|horario(?: laboral)?)\s*(?::\s*|(?:ser[aá]|ser[ií]a|es)\s+(?:dentro del horario de\s+|de\s+)?|de\s+|(?=full[ -]?time|part[ -]?time))(.+)/i,
    );
    const explicit = labeled?.[1];
    if (explicit) return scheduleText(explicit);
  }
  for (const line of lines) {
    if (
      /trabajar|puesto|desempeñarse|vacante|disponibilidad\s*:|^\s*(?:[•-]\s*)?(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bados?|domingos?)/i.test(
        line,
      )
    ) {
      const days = line.match(
        /\b((?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bados?|domingos?)\s+a\s+(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bados?|domingos?)\b.*)/i,
      );
      if (days) return scheduleText(days[1]);
    }
    if (/\bpuesto (?:es|requiere)\b/i.test(line)) {
      const shift = line.match(
        /\b(turnos? rotativos? de \d[^.\n]*|tiempo (?:completo|parcial))\b/i,
      );
      if (shift) return scheduleText(shift[1]);
    }
  }
  return "";
}
function scheduleText(raw: string) {
  const first = raw
    .split(
      /\.\s+(?!(?:[Yy] |[Oo] |[Ll]os (?:viernes|s[aá]bados)\b|[Tt]urno\b|[Uu]n franco\b))(?=[A-ZÁÉÍÓÚÑ])/u,
    )[0]
    .split(
      /,?\s+(?:por la zona de|en la (?:localidad|zona) de|con incorporaci[oó]n|con disponibilidad para viajar|en (?=[A-ZÁÉÍÓÚÑ]))/u,
    )[0];
  const value = known(first);
  if (!value) return "";
  if (/^full[ -]?time$/i.test(value)) return "Tiempo completo";
  if (/^part[ -]?time$/i.test(value)) return "Tiempo parcial";
  return firstCapital(value);
}
function jobTypeFact(description: string) {
  const explicit = description.match(
    /(?:^|\n)\s*(?:[•-]\s*)?(?:tipo de contrataci[oó]n|contrataci[oó]n|tipo de contrato)\s*:\s*([^\n]+)/i,
  );
  const contract = known(explicit?.[1] || "");
  if (contract) return firstCapital(contract);
  const inline = description.match(
    /\b(?:con contrataci[oó]n|contrato)\s+(por tiempo (?:indeterminado|determinado)|a plazo fijo)\b/i,
  );
  if (inline) return firstCapital(inline[1]);
  const modality = description.match(
    /(?:^|\n)\s*(?:[•-]\s*)?modalidad\s*:\s*([^\n.]+)/i,
  );
  if (modality && known(modality[1])) return firstCapital(known(modality[1]));
  const stated = description.match(
    /(?:el puesto es|de manera|modalidad de trabajo|en modalidad)\s+(presencial|h[ií]brid[oa]|remot[oa])\b/i,
  );
  if (!stated) return "";
  return /^h/i.test(stated[1])
    ? "Híbrida"
    : /^r/i.test(stated[1])
      ? "Remota"
      : "Presencial";
}
export function directoryFacts(job: DirectorySource) {
  const text = job.description.replace(/[^\S\r\n]+/g, " ");
  const titleSchedule = job.title.match(
    /(?:^|[|(–—-]\s*)(full[ -]?time|part[ -]?time|tiempo (?:completo|parcial))(?=\s*[)|–—-]|$)/i,
  )?.[1];
  const titleModality = job.title.match(
    /(?:^|[|(–—-]\s*)(remot[oa]|presencial|h[ií]brid[oa])(?=\s*[)|–—-]|$)/i,
  )?.[1];
  return {
    location: locationFact(job.location, text),
    schedule:
      workSchedule(text) || (titleSchedule ? scheduleText(titleSchedule) : ""),
    jobType:
      jobTypeFact(text) ||
      (titleModality
        ? firstCapital(titleModality)
        : /^remot[oa]$/i.test(job.location.trim())
          ? "Remota"
          : ""),
  };
}
