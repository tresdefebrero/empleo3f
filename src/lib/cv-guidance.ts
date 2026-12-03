const tasks = {
  crear:
    "Ayudame a armar un primer borrador de mi CV en español de Argentina. Si todavía no tuve empleo formal, incluí proyectos, prácticas, changas o voluntariados que yo mencione.",
  adaptar:
    "Ayudame a adaptar mi CV en español de Argentina al puesto indicado. Si falta el texto de la oferta o mi CV actual, pedime una versión sin datos de contacto. Señalá qué experiencias conviene destacar y proponé una redacción concreta para cada una.",
  revisar:
    "Revisá mi CV en español de Argentina. Pedime su texto sin datos de contacto. Devolveme tres mejoras prioritarias con una propuesta de redacción y explicá cómo ayudan a entender mi perfil.",
};

export type CvGoal = keyof typeof tasks;

export function titleFromQuery(value?: string | string[]) {
  return (Array.isArray(value) ? value[0] : value)?.trim().slice(0, 180) || "";
}

export function cvPrompt(
  goal: CvGoal,
  job: string,
  experience: string,
  studies: string,
  interests: string,
) {
  const facts = [
    ["Puesto que me interesa", job],
    ["Experiencias y tareas", experience],
    ["Estudios y cursos", studies],
    ["Intereses y hobbies", interests],
  ].flatMap(([name, value]) =>
    value.trim() ? [name + ": " + value.trim()] : [],
  );
  return [
    tasks[goal],
    facts.join("\n"),
    !job.trim() &&
      "Preguntame a qué tipo de trabajo quiero postularme antes de elegir qué destacar.",
    "Usá sólo información que yo confirme. Si faltan datos, haceme hasta tres preguntas concretas. Conservá el estado real de mis estudios y evitá inventar fechas, conocimientos, títulos o resultados.",
    "Adaptá el vocabulario, el tono y el orden de las secciones a las tareas del puesto. Destacá primero los conocimientos más relevantes. Mencioná un hobby sólo si ayuda a mostrar una habilidad concreta para ese trabajo.",
    "Escribí con lenguaje claro y frases breves. Ordená las experiencias de la más reciente a la más antigua. Para cada tarea relevante, ayudame a explicar qué hice, con qué herramienta y qué resultado pude comprobar. Dejá marcadores para que agregue mis datos de contacto en mi propia copia.",
  ]
    .filter(Boolean)
    .join("\n\n");
}
