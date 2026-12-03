import { alertsHref } from "@/constants/home-sections";
import {
  official,
  cacheDays,
  localFallbackMs,
} from "@/constants/assistant/answers";
import { suggestions } from "@/constants/assistant/questions";

import { eq, sql } from "drizzle-orm";
import { assistantAnswers } from "@/services/assistant/schema/answer";
import { reserveQuestion, quotaStatus } from "./assistant-quota";
import { createHash } from "node:crypto";
import { canShareAssistantText } from "@/lib/assistant/assistant-context";
import type { Database } from "@/services/database/connection";
import { directoryFacts } from "@/lib/offers/directory-facts";
import { sectorName } from "@/lib/offers/job-sectors";
import type { Job } from "@/lib/offers/job-model";
import { catalogIntent, fold, uncertain } from "./catalog-intent";
import { normalizeSearch, portalIntent } from "./portal-intent";
import type { PriorTurn } from "@/lib/assistant/assistant-context";
import { followUp, socialAnswer } from "./conversation-intent";
import { geminiModel, generateAnswer } from "./gemini-answer";
import { cacheQuestion } from "./question-cache";
import { officeAnswer } from "./office-answers";
import { type Answer } from "./questions";

const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");
const normalize = (value: string) =>
  value.trim().normalize("NFKC").toLocaleLowerCase("es").replace(/\s+/g, " ");
const jobLink = (job: Job) => ({
  href: "/ofertas/" + encodeURIComponent(job.id),
  label:
    job.title + (job.status === "unverified" ? " · Vigencia a confirmar" : ""),
});

function suggested(index: number, jobs: Job[]): Answer {
  if (index === 1)
    return {
      text: "Elegí una oferta abierta y tocá «Postularme». Completá tus datos de contacto, respondé las preguntas del puesto y adjuntá tu CV en PDF de hasta 4 MB. Revisá las respuestas antes de enviarlas.",
      links: [official],
    };
  if (index === 2)
    return {
      text: "Ingresá tu correo en Alertas de empleo, elegí las categorías que te interesen y confirmá desde el mensaje que recibas. Podés elegir todas.",
      links: [{ href: alertsHref, label: "Crear mi alerta" }],
    };
  const open = jobs.filter((j) => j.status === "open");
  const counts = new Map<string, number>();
  for (const job of open) {
    const sector = sectorName(job.title);
    counts.set(sector, (counts.get(sector) || 0) + 1);
  }
  const leading = [...counts]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name, n]) => name + " (" + n + ")")
    .join(", ");
  return {
    text: open.length
      ? "El portal registra " +
        open.length +
        (open.length === 1 ? " búsqueda abierta." : " búsquedas abiertas.") +
        " Por sector: " +
        leading +
        "."
      : "Por el momento el portal no registra búsquedas con vigencia confirmada.",
    links: open.length
      ? [...open.slice(0, 4).map(jobLink), official]
      : [official],
  };
}

function localAnswer(question: string, jobs: Job[]): Answer {
  const empty = uncertain();
  const query = normalizeSearch(fold(question));
  const portal = portalIntent(query);
  if (portal) return portal;
  if (
    /^(?:(?:como (?:puedo |hago para )?|quiero |puedo |me interesa )?)(?:ofrecer|ofrezco|ensenar|dictar|proponer) (?:un |una |mi |el )?(?:habilidad|oficio|curso|servicio|taller)(?: de .+| en el portal)?$/.test(
      query,
    )
  )
    return {
      text: "Podés proponer un oficio, servicio o taller. Indicá a quién está dirigido, tu disponibilidad y cómo contactarte. El equipo revisa la propuesta.",
      links: [{ href: "/propuestas/habilidad", label: "Ofrecer mi habilidad" }],
    };
  if (
    /^(?:(?:como (?:puedo |hago para )?|quiero |puedo |me interesa )?)(?:publicar|publico|proponer|ofrecer) (?:un |una |mi |el )?(?:puesto|vacante|empleo|oferta)(?: de (?:empleo|trabajo)| en el portal)?$/.test(
      query,
    )
  )
    return {
      text: "Completá la propuesta con la organización, el puesto, las tareas, el lugar y la modalidad de trabajo. El equipo revisa los datos que envíes.",
      links: [{ href: "/propuestas/empleo", label: "Proponer una oferta" }],
    };
  if (
    /^(?:como (?:puedo |hago para )?(?:me )?(?:suscribirme|suscribo|activar|activo|recibir|recibo)|quiero (?:recibir|activar)) (?:las? |los? |una? )?(?:alertas?|avisos)(?: de (?:nuev[oa]s? )?(?:empleos?|trabajos?|ofertas?)| por correo)?$/.test(
      query,
    )
  )
    return suggested(2, jobs);
  if (
    /^(?:como (?:me )?(?:postulo|postularme|aplico)(?: (?:a|para) (?:un|una|el|la) (?:oferta|empleo|puesto|trabajo))?|como (?:envio|enviar|subir) (?:mi |el )?cv(?: (?:en|por) el portal)?)$/.test(
      query,
    )
  )
    return suggested(1, jobs);
  if (
    /^(?:que |cuales |cuales son las |hay |mostrar |ver |busco )?(?:empleos|ofertas|vacantes|puestos|trabajos)(?: (?:hay|abiert[oa]s?|disponibles|vigentes|ahora|hoy|de empleo|de trabajo))*$/.test(
      query,
    )
  )
    return suggested(0, jobs);
  const helpSection = query.match(
    /^(?:(?:donde (?:esta[n]?|(?:puedo )?(?:encuentro|encontrar|ver))|como (?:entro|accedo) a|ver|abrir) )?(?:la |el |las )?(ayuda|glosario|preguntas frecuentes|faq|guia del portal)(?: del portal)?$/,
  )?.[1];
  if (helpSection) {
    if (helpSection === "glosario")
      return {
        text: "El glosario explica los términos que se usan en el portal.",
        links: [{ href: "/ayuda#glosario", label: "Abrir el glosario" }],
      };
    if (helpSection === "preguntas frecuentes" || helpSection === "faq")
      return {
        text: "En el Centro de ayuda podés consultar las preguntas frecuentes.",
        links: [
          { href: "/ayuda#preguntas", label: "Ver preguntas frecuentes" },
        ],
      };
    return {
      text: "En el Centro de ayuda podés buscar guías, preguntas frecuentes y términos del portal.",
      links: [{ href: "/ayuda", label: "Abrir el Centro de ayuda" }],
    };
  }
  const intent = catalogIntent(query, jobs);
  if (intent.answer) return intent.answer;
  const matches = intent.matches.slice(0, 3);
  return matches.length
    ? {
        text: "Coincidencias en el catálogo",
        links: matches.map((job) => {
          const facts = directoryFacts(job);
          return {
            ...jobLink(job),
            detail: [
              ...new Set(
                [facts.location, facts.schedule, facts.jobType].filter(Boolean),
              ),
            ].join(" · "),
          };
        }),
      }
    : empty;
}

const inFlight = new Map<string, Promise<Answer | undefined>>();

export async function ask(
  database: Database,
  id: string,
  question: string,
  allJobs: Job[],
  prior: readonly PriorTurn[] = [],
) {
  const normalized = normalize(question);
  const index = suggestions.findIndex((s) => normalize(s) === normalized);
  if (index < 0 && !reserveQuestion(database, id)) return null;

  const jobs = allJobs
    .filter((j) => j.status !== "closed")
    .sort((a, b) => a.id.localeCompare(b.id));
  const history = prior
    .slice(-3)
    .filter((turn) => canShareAssistantText(turn.question));
  const query = fold(question);
  const quick = index >= 0 ? suggested(index, jobs) : socialAnswer(query);
  const publicQuestion = canShareAssistantText(question);
  const useGemini = !quick && publicQuestion && !!process.env.GEMINI_API_KEY;
  const provider = useGemini ? geminiModel() : "local";
  const cacheKey = digest(
    JSON.stringify([
      14,
      provider,
      index >= 0 ? normalized : cacheQuestion(question),
      jobs,
      quick
        ? []
        : history.map((turn) => [cacheQuestion(turn.question), turn.offerIds]),
    ]),
  );
  const now = Date.now();
  database
    .delete(assistantAnswers)
    .where(
      sql`COALESCE(json_extract(${assistantAnswers.answer}, '$.expires'), 0) <= ${now}`,
    )
    .run();
  const cached =
    publicQuestion &&
    database
      .select({ answer: assistantAnswers.answer })
      .from(assistantAnswers)
      .where(eq(assistantAnswers.key, cacheKey))
      .get();
  if (cached) {
    return {
      answer: JSON.parse(String(cached.answer)).result as Answer,
      ...quotaStatus(database, id),
    };
  }

  let fallback =
    quick ??
    followUp(query, history, jobs) ??
    officeAnswer(question) ??
    localAnswer(question, jobs);
  if (history.length && fallback.text === uncertain().text) {
    fallback = uncertain(
      "¿Querés consultar una oferta, preparar tu CV o hablar con la Oficina de Empleo? Si buscás trabajo, decime el puesto o la localidad.",
    );
  }

  let generated: Answer | undefined;
  if (useGemini) {
    let pending = inFlight.get(cacheKey);
    if (!pending) {
      pending = generateAnswer(question, jobs, history, fallback).finally(() =>
        inFlight.delete(cacheKey),
      );
      inFlight.set(cacheKey, pending);
    }
    generated = await pending;
  }
  const answer = generated ?? fallback;
  if (publicQuestion) {
    const ttl = useGemini && !generated ? localFallbackMs : cacheDays;
    database
      .insert(assistantAnswers)
      .values({
        key: cacheKey,
        answer: JSON.stringify({ expires: Date.now() + ttl, result: answer }),
      })
      .onConflictDoNothing({ target: assistantAnswers.key })
      .run();
  }
  return { answer, ...quotaStatus(database, id) };
}
