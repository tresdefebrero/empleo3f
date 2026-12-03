import type { Job } from "../lib/job-model";
import { sectorName } from "../lib/job-sectors";
import { whatsapp, type Answer } from "./questions";

export const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const human = {
  href: whatsapp,
  label: "Consultar con la Oficina de Empleo por WhatsApp",
};
export function uncertain(
  text = "No estoy seguro de haber entendido tu consulta. Puedo ayudarte a buscar una oferta o a usar el portal. Si preferís hablar con una persona, escribile a la Oficina de Empleo.",
): Answer {
  return { text, links: [human] };
}

const fillers = new Set(
  "a al algo algun alguna algunas algunos ante aqui avisa busco buscamos buscar buscando buscame busquedas busqueda busca buscas cargo cargos como con conseguir consulta cual cuales cuando donde cuanto cuantos cuanta cuantas cual de del de el ella en entre es esa ese esta estas este estos estoy estan gente haber hacen hay informacion la las lo los me mi mis necesito necesita necesitan necesitaria nombre ofrecen para piden pido por podria puedo puede pueden puesto puestos que queda quedan queria quiero requisitos saber se seria si sobre son su sus te tiene tienen tengo trabaja trabajar trabajo trabajos un una unas unos vacante vacantes ver y yo oferta ofertas empleo empleos postular postularme postulo postulacion postularse abierta abiertas abierto abiertos disponibles disponible vigente vigentes referencia ref numero nro the a an of in is are at and for i do does job jobs hiring opening openings role roles where what which how looking find show please".split(
    /\s+/,
  ),
);
type Topic = { question: RegExp; evidence: RegExp; label: string };
const topics: Topic[] = [
  {
    question:
      /\b(?:edad(?:es)?|anos cumplidos|tengo \d{1,3} anos|age|age limit)\b/,
    evidence:
      /\bedad(?:es)?\b|\b(?:mayor(?:es)?|menor(?:es)?|entre|desde|hasta|a partir de) (?:de )?\d{1,2}\b[^.\n]{0,24}\banos\b|\b\d{1,2} anos (?:cumplidos|de edad)\b/,
    label: "edad",
  },
  {
    question: /\b(?:salario|sueldo|remuneracion|pagan|paga|salary|pay)\b/,
    evidence: /\b(?:salario|sueldo|remuneracion|salarial|salary|pay)\b/,
    label: "remuneración",
  },
  {
    question: /\b(?:horarios?|jornada|turnos?|schedule|shift)\b/,
    evidence:
      /\b(?:horarios?|jornada|turnos?|lunes|martes|miercoles|jueves|viernes|sabados?|domingos?|hours|shift|schedule)\b/,
    label: "horario",
  },
];
const topicWords = new Set(
  "edad edades anos cumplidos age limit minimo minima maximo maxima limites limite requerida requerido aceptan exigen exige requerida admiten aplicar postulacion postularme salario sueldo remuneracion pagan paga salary pay horarios horario jornada turnos turno schedule shift".split(
    " ",
  ),
);
const unrelatedSubject =
  /\b(?:tu edad|tu nombre|tu familia|tus padres|tu creador|tu sueldo|how old are you|your age|your name|you married)\b|\b(?:edad|anos|familia|hermanos|mascotas) (?:tenes|tienes)\b/;
const catalogContext =
  /\b(?:empleos?|trabajos?|trabajar|postul\w+|puestos?|ofertas?|vacantes?|requisitos?|jobs?|hiring|opening|role)\b/;
export function catalogIntent(
  question: string,
  jobs: Job[],
): { answer?: Answer; matches: Job[] } {
  const q = fold(question);
  const words = (v: string) => fold(v).split(/\s+/).filter(Boolean);
  const topic = topics.find((t) => t.question.test(q));
  const context = catalogContext.test(q);
  if (unrelatedSubject.test(q)) return { answer: uncertain(), matches: [] };
  const tokens = [
    ...new Set(
      words(q).filter((t) => !fillers.has(t) && !(topic && topicWords.has(t))),
    ),
  ];
  const noTarget = tokens.length === 0;
  if (
    topic &&
    (noTarget ||
      (topic.label === "edad" && tokens.every((t) => /^\d{1,3}$/.test(t)))) &&
    (context || /\b(?:minima|maxima|limite|piden|exigen|requerida)\b/.test(q))
  )
    return {
      answer: uncertain(
        "¿De qué oferta se trata? Decime el puesto o el número de referencia para revisar lo que dice su ficha.",
      ),
      matches: [],
    };
  if (noTarget) return { matches: [] };
  if (
    /^(?:que (?:es|significa)|quien invento|como se escribe|what is|como funciona)\b/.test(
      q,
    )
  )
    return { answer: uncertain(), matches: [] };
  const search =
    context ||
    /^(?:(?:estoy )?buscando|busco|quiero trabajar|necesito trabajo|looking for)\b/.test(
      q,
    );
  const matches = jobs
    .map((job) => {
      const headings = new Set(
        words(
          [job.id, job.title, job.location, sectorName(job.title)].join(" "),
        ),
      );
      const details = new Set(words(job.description));
      // Short titles and IDs can stand alone. Descriptive text is only searched on an explicit employment query.
      if (
        !tokens.every(
          (t) => headings.has(t) || (search && !topic && details.has(t)),
        )
      )
        return { job, score: 0 };
      const headingHits = tokens.filter((t) => headings.has(t)).length;
      return {
        job,
        score: tokens.includes(fold(job.id))
          ? 100
          : headingHits * 5 + (search ? 1 : 0),
      };
    })
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((m) => m.job);
  if (topic && matches.length) {
    const links = matches
      .flatMap((job) => {
        const line = job.description
          .split(/\n|(?<=[.!?])\s+/)
          .map((line) => line.trim())
          .find(
            (line) =>
              topic.evidence.test(fold(line)) &&
              !(
                topic.label === "edad" &&
                /anos? de experiencia/.test(fold(line)) &&
                !/\bedad\b/.test(fold(line))
              ),
          );
        return line
          ? [
              {
                href: "/ofertas/" + encodeURIComponent(job.id),
                label:
                  job.title +
                  (job.status === "unverified"
                    ? " · Vigencia a confirmar"
                    : ""),
                detail: line,
              },
            ]
          : [];
      })
      .slice(0, 3);
    if (!links.length)
      return {
        matches: [],
        answer: uncertain(
          "La ficha no especifica ese dato de " +
            topic.label +
            ". Podés consultarlo con la Oficina de Empleo.",
        ),
      };
    return {
      matches: [],
      answer: {
        text: "Esto es lo que indican las fichas sobre " + topic.label + ".",
        links,
      },
    };
  }
  if (
    !matches.length &&
    /^(?:(?:busco|estoy buscando|quiero encontrar|hay|tienen|que) )?(?:ofertas?|puestos?|trabajos?|empleos?|vacantes?) (?:de |en |para )/.test(
      q,
    )
  )
    return {
      matches: [],
      answer: uncertain(
        "No encontré una oferta del catálogo que coincida con esa búsqueda. La Oficina de Empleo puede orientarte por WhatsApp.",
      ),
    };
  return { matches };
}
