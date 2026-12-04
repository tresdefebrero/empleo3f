import { employerLinks } from "@/constants/navigation/employment";
import { employerProgramGroups } from "@/data/employers/programs";
import { defaultMessages } from "@/i18n/messages";
import { foldWords } from "@/utils/text/fold";
import type { AssistantAnswer as Answer, PriorTurn } from "@/types/assistant/contracts";
import type { GeminiSource as Source } from "@/types/assistant/gemini-answer";
import type { Job } from "@/types/offers/offer";
import { offersHref, alertsHref } from "@/constants/home-sections";
import { instruction, schema } from "@/constants/assistant/gemini";
import { suggestions } from "@/constants/assistant/questions";
import { whatsapp } from "@/constants/office";
import { publicOfferPath } from "@/lib/offers/public-paths";

import { priorFromChat } from "@/services/assistant/context";
import { catalogIntent } from "./catalog-intent";
import { greetingReply, repairReply } from "./conversation-intent";
import { officeAnswer } from "./office-answers";

const geminiModel = () =>
  process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

const guide = (
  id: string,
  fact: string,
  href: string,
  label: string,
): Source => ({ id, fact, links: [{ href, label }] });

const guides: Source[] = [
  guide(
    "browse",
    "Empleo 3F reúne búsquedas laborales en Tres de Febrero. Podés consultar las ofertas por puesto, sector o localidad.",
    offersHref,
    "Ofertas de empleo",
  ),
  guide(
    "apply",
    "Para postularte, abrí la ficha de una oferta abierta, elegí Postularme, completá el formulario, adjuntá tu CV en PDF de hasta 4 MB y revisá los datos antes de enviarlos.",
    offersHref,
    "Ver ofertas abiertas",
  ),
  guide(
    "alerts",
    "Para recibir avisos por correo, elegí las categorías de empleo que te interesen y confirmá tu suscripción desde el mensaje de verificación.",
    alertsHref,
    "Alertas de empleo",
  ),
  guide(
    "cv",
    "La guía de CV ofrece ejemplos y ayuda para preparar un currículum y adaptarlo a un puesto.",
    "/ayuda/cv",
    "Guía de CV",
  ),
  guide(
    "help",
    "El Centro de ayuda ofrece guías paso a paso, preguntas frecuentes y un glosario del portal.",
    "/ayuda",
    "Centro de ayuda",
  ),
  guide(
    "publish",
    "Una organización puede proponer una búsqueda. El equipo revisa la propuesta antes de publicarla.",
    "/propuestas/empleo",
    "Proponer una oferta",
  ),
  guide(
    "employer-service",
    defaultMessages.employers.talent.body,
    "/empleadores#como-funciona",
    defaultMessages.employers.talent.title,
  ),
  ...employerProgramGroups.flatMap(({ programs }) =>
    programs.map((id) => {
      const program = defaultMessages.employers.programs[id];
      return guide("employer-" + id, program.title + ". " + program.body, employerLinks[id], program.title);
    }),
  ),
  guide(
    "national-portal",
    defaultMessages.employers.national.body,
    employerLinks.national,
    defaultMessages.footer.directory.national,
  ),
  guide(
    "employer-advice",
    defaultMessages.employers.advice.body,
    "/empleadores#asesoramiento",
    defaultMessages.footer.directory.advice,
  ),
  guide(
    "skill",
    "Podés proponer un oficio, servicio o taller. Indicá el público, tu disponibilidad y cómo contactarte.",
    "/propuestas/habilidad",
    "Ofrecer una habilidad",
  ),
  guide(
    "human",
    "Para pedir atención humana, escribí a la Oficina de Empleo por WhatsApp. No hay información sobre personas específicas que trabajen allí.",
    whatsapp,
    "WhatsApp de la Oficina",
  ),
  ...[...suggestions.slice(3), "Correo de la Oficina de Empleo"].flatMap(
    (question, i) => {
      const answer = officeAnswer(question);
      return answer
        ? [
            {
              id: "office" + i,
              fact: [
                question,
                answer.text,
                ...(answer.copies ?? []).map((c) => c.label + " " + c.value),
              ].join("\n"),
              links: answer.links,
              copies: answer.copies,
            },
          ]
        : [];
    },
  ),
];

function sourcesFor(
  question: string,
  jobs: Job[],
  history: readonly PriorTurn[],
  fallback?: Answer,
) {
  const publicJobs = jobs.filter((j) => j.status !== "closed");
  const priorIds = history.flatMap((t) => t.offerIds);
  const matched = catalogIntent(question, publicJobs).matches;
  const tokens = foldWords(question)
    .split(" ")
    .filter((word) => word.length > 3);
  const recent = new Set(priorIds);
  const score = (job: Job) => {
    const heading = foldWords(job.title + " " + job.location).split(" ");
    return (
      (recent.has(job.id) ? 1000 : 0) +
      (fallback?.links.some((link) => link.href === publicOfferPath(job))
        ? 100
        : 0) +
      (matched.includes(job) ? 30 : 0) +
      tokens.filter((word) => heading.includes(word)).length
    );
  };
  const candidates = publicJobs
    .map((job) => ({ job, score: score(job) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 24);
  const sources: Source[] = [...guides];
  for (const [i, { job }] of candidates.entries()) {
    const label =
      job.title +
      (job.status === "unverified" ? " · Vigencia a confirmar" : "");
    sources.push({
      id: "job:" + job.id,
      fact: [
        job.title,
        job.location,
        job.status === "open" ? "Abierta" : "Vigencia a confirmar",
        i < 12 ? job.description.slice(0, 1200) : "",
      ]
        .filter(Boolean)
        .join("\n"),
      links: [{ href: publicOfferPath(job), label }],
    });
  }
  return sources;
}

function safeHistory(history: readonly PriorTurn[], publicIds: Set<string>) {
  return history.slice(-3).flatMap((t) => {
    const question = priorFromChat([
      { question: t.question.slice(0, 450), answer: { links: [] } },
    ])[0]?.question;
    return question
      ? [
          {
            question,
            offerIds: t.offerIds
              .slice(0, 4)
              .map((id) => (publicIds.has(id) ? id : "")),
          },
        ]
      : [];
  });
}

// The model emits source identifiers, never navigation targets. Only server-owned links
// can reach the client, and each citation must be present verbatim in its supplied source.
function decode(raw: string, sources: Source[]): Answer | undefined {
  const obj = JSON.parse(raw);
  if (obj?.conversation === "greeting") return greetingReply;
  if (obj?.conversation === "repair") return repairReply;
  if (
    !obj ||
    obj.supported !== true ||
    typeof obj.text !== "string" ||
    !Array.isArray(obj.refs) ||
    obj.refs.length === 0 ||
    obj.refs.length > 4
  )
    return;
  const text = obj.text.trim();
  if (
    !text ||
    text.length > 1800 ||
    /(?:[a-z][a-z\d+.\-]*:\/\/|www\.|mailto:|tel:|[\w.+-]+@[\w.-]+|\b[\p{L}\d-]+\.[\p{L}]{2,}\b|(?:\d[ ().+-]*){7}|[<>\[\]\/])/iu.test(
      text,
    )
  )
    return;
  const links: Answer["links"] = [];
  const copies: NonNullable<Answer["copies"]> = [];
  const evidence: string[] = [];
  for (const ref of obj.refs) {
    if (!ref || typeof ref.id !== "string" || typeof ref.quote !== "string")
      return;
    const source = sources.find((s) => s.id === ref.id);
    const quote = ref.quote.trim();
    if (
      !source ||
      quote.length < 2 ||
      quote.length > 500 ||
      !source.fact.includes(quote)
    )
      return;
    evidence.push(quote);
    for (const link of source.links) {
      if (links.some((item) => item.href === link.href)) continue;
      const detail =
        source.id.startsWith("job:") &&
        quote !== link.label &&
        !/[\/@<>]|www\.|\w\.\w{2,}/i.test(quote)
          ? quote
          : undefined;
      links.push(detail ? { ...link, detail } : link);
    }
    for (const c of source.copies ?? [])
      if (!copies.some((x) => x.value === c.value)) copies.push(c);
  }
  const digits = (value: string) => value.match(/\d+(?:[.,:]\d+)*/g) ?? [];
  const supportedNumbers = new Set(digits(evidence.join(" ")));
  if (
    digits(text.replace(/\b(?:Empleo\s*)?3F\b/gi, "")).some(
      (n) => !supportedNumbers.has(n),
    )
  )
    return;
  return { text, links, ...(copies.length ? { copies } : {}) };
}

export async function generateAnswer(
  question: string,
  jobs: Job[],
  history: readonly PriorTurn[],
  fallback?: Answer,
  signal?: AbortSignal,
): Promise<Answer | undefined> {
  const key = process.env.GEMINI_API_KEY;
  if (!key || !priorFromChat([{ question, answer: { links: [] } }]).length)
    return;
  const recent = safeHistory(
    history,
    new Set(jobs.filter((j) => j.status !== "closed").map((j) => j.id)),
  );
  const sources = sourcesFor(question, jobs, recent, fallback);
  const timeout = AbortSignal.timeout(15_000);
  try {
    const res = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/" +
        encodeURIComponent(geminiModel()) +
        ":generateContent",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        cache: "no-store",
        signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: instruction }] },
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: JSON.stringify({
                    question,
                    history: recent,
                    sources: sources.map(({ id, fact }) => ({ id, fact })),
                  }),
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json",
            responseSchema: schema,
          },
        }),
      },
    );
    if (!res.ok) {
      console.warn("Gemini assistant request failed", res.status);
      return;
    }
    const candidate = (await res.json()).candidates?.[0];
    if (candidate?.finishReason && candidate.finishReason !== "STOP") return;
    const raw = candidate?.content?.parts
      ?.filter((p: { thought?: boolean }) => !p.thought)
      .map((p: { text?: string }) => p.text ?? "")
      .join("");
    if (typeof raw === "string" && raw.length < 10000)
      return decode(raw, sources);
  } catch {
    if (!signal?.aborted)
      console.warn(timeout.aborted ? "Gemini assistant timed out" : "Gemini assistant response could not be read");
    return;
  }
}
