import type { AssistantAnswer as Answer } from "@/types/assistant/contracts";
import type { Job } from "@/types/offers/offer";
import {
  human,
  fillers,
  topics,
  topicWords,
  unrelatedSubject,
  catalogContext,
} from "@/constants/assistant/catalog";

import { sectorName } from "@/lib/offers/job-sectors";

export const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

export function uncertain(
  text = "No estoy seguro de haber entendido tu consulta. Puedo ayudarte a buscar una oferta o a usar el portal. Si preferís hablar con una persona, escribile a la Oficina de Empleo.",
): Answer {
  return { text, links: [human] };
}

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
