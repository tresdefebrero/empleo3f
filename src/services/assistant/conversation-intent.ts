import { foldWords } from "@/utils/text/fold";
import type { AssistantAnswer as Answer, PriorTurn } from "@/types/assistant/contracts";
import type { Job } from "@/types/offers/offer";
import { contact, browse } from "@/constants/assistant/answers";
import { whatsapp } from "@/constants/office";
import {
  publicApplicationPath,
  publicOfferPath,
} from "@/lib/offers/public-paths";

import { catalogIntent } from "./catalog-intent";

import { normalizeSearch } from "./portal-intent";
import messages from "@/messages/es.json";

export const greetingReply: Answer = { text: messages.assistant.replies.greeting, links: [] };
export const repairReply: Answer = { text: messages.assistant.replies.repair, links: [] };

export function socialAnswer(q: string): Answer | undefined {
  if (
    /^(?:hola|buenas|buenos dias|buenas (?:tardes|noches)|hola ?(?:buenas|que tal)|que tal|(?:hola *)?como (?:estas|andas|va|te va))$/.test(
      q,
    )
  )
    return greetingReply;
  if (
    /^(?:no (?:me (?:entendiste|estas respondiendo bien|estarias respondiendo bien|respondiste bien)|era eso|responde a mi pregunta)|eso no (?:pregunte|es lo que pregunte)|me entendiste mal)$/.test(q)
  )
    return repairReply;
  if (/^(?:hi|hello|hey|good (?:morning|afternoon|evening))$/.test(q))
    return {
      text: "Hello! What role or location are you interested in? I can also help with your CV or an application.",
      links: [{ href: browse.href, label: "Browse jobs" }],
    };
  if (/^(?:(?:muchas|mil) gracias|gracias)(?: por (?:todo|la ayuda))?$/.test(q))
    return {
      text: "¡De nada! Si necesitás consultar otra oferta, decime el puesto o la localidad.",
      links: [],
    };
  if (/^(?:thanks|thank you)(?: very much| for (?:your|the) help)?$/.test(q))
    return {
      text: "You’re welcome! If you want to check another opening, tell me the role or location.",
      links: [],
    };

  // An explicit request to reach a person can be routed to the public office channel.
  // Never use the supplied name as evidence of employment or availability.
  if (
    /^(?:(?:quiero|quisiera|necesito|puedo|como puedo|me gustaria) )?(?:hablar|comunicarme|contactarme) con (?:una? |la |el )?[a-z]+(?: [a-z]+){0,2}$/.test(
      q,
    ) ||
    /^(?:quiero|necesito|quisiera) (?:que me (?:atienda|responda) (?:una? )?(?:persona|asesor|operador)|atencion humana)$/.test(
      q,
    )
  )
    return {
      text: "Podés escribir al WhatsApp de la Oficina de Empleo. Si buscás a alguien en particular, preguntá allí por esa persona.",
      links: [contact],
    };
  if (
    /^(?:(?:i (?:want|need|would like) to|can i|how can i) )?(?:talk|speak) (?:to|with) (?:a |an |the )?[a-z]+(?: [a-z]+){0,2}$/.test(
      q,
    )
  )
    return {
      text: "Message the Employment Office on WhatsApp. If you want to reach a particular person, ask the office directly.",
      links: [{ href: whatsapp, label: "Message the Employment Office" }],
    };
}

export function followUp(
  q: string,
  prior: readonly PriorTurn[],
  jobs: Job[],
): Answer | undefined {
  const previous = prior.at(-1);
  if (!previous) return;
  const refinement = q.match(/^(?:y en|and in) (.+)$/);
  if (refinement) {
    // Only combine a known catalogue location with an identifiable previous search.
    const local = jobs.filter((job) => foldWords(job.location) === refinement[1]);
    const previousQuery = normalizeSearch(foldWords(previous.question));
    const role = catalogIntent(previousQuery, jobs).matches;
    const genericSearch =
      /^(?:busco (?:trabajo|empleo)|quiero buscar trabajo|que ofertas (?:hay|estan abiertas)|looking for (?:a job|work)|what jobs are available)$/.test(
        previousQuery,
      );
    if (local.length && (role.length || genericSearch)) {
      const matches = role.length
        ? local.filter((job) => role.some((found) => found.id === job.id))
        : local;
      return matches.length
        ? {
            text:
              "Estas fichas coinciden con tu búsqueda en " +
              local[0].location +
              ".",
            links: matches.slice(0, 3).map((job) => ({
              href: publicOfferPath(job),
              label: job.title,
            })),
          }
        : {
            text:
              "No encontré ese puesto en " +
              local[0].location +
              ". Podés revisar otras búsquedas en el catálogo.",
            links: [browse],
          };
    }
  }
  const positions = [
    ["primer", "primero", "primera", "first"],
    ["segundo", "segunda", "second"],
    ["tercer", "tercero", "tercera", "third"],
    ["cuarto", "cuarta", "fourth"],
    ["quinto", "quinta", "fifth"],
  ];
  const ordinal = q.match(
    /^(?:(?:me interesa|mostrame|ver|quiero ver|tell me about|show me) )?(?:la |el |the )?(primer[oa]?|segund[oa]|tercer[oa]?|cuart[oa]|quint[oa]|first|second|third|fourth|fifth)(?: oferta| puesto| one| listing)?$/,
  )?.[1];
  const topic = q.replace(/^(?:y |and )/, "");
  const details =
    /^(?:mas (?:info(?:rmacion)?|detalles)|contame mas|me interesa|(?:esa|ese)(?: oferta| puesto)?|tell me more|more details|that one)$/;
  const apply =
    /^(?:(?:como|donde) (?:puedo )?(?:me postulo|postularme|aplico)(?: (?:a |para )?(?:esa|ese)(?: oferta| puesto)?)?|how (?:do|can) i apply(?: for (?:it|that one))?)$/;
  const fact =
    /^(?:(?:que|cual es el|el|la) )?(edad|sueldo|salario|horario|jornada|turno|salary|pay|schedule|age)(?: piden| tiene)?$/;
  if (
    !ordinal &&
    !details.test(topic) &&
    !apply.test(topic) &&
    !fact.test(topic)
  )
    return;
  // Resolve the position against the original ordering before filtering out closed offers.
  const original = previous.offerIds.slice(0, 5);
  if (!original.length) return;
  const links = jobs
    .filter((job) => original.includes(job.id))
    .map((job) => ({
      href: publicOfferPath(job),
      label: job.title,
    }));
  const i = ordinal
    ? positions.findIndex((words) => words.includes(ordinal))
    : 0;
  if (!links.length)
    return {
      text: "Las referencias anteriores ya no están disponibles. Podés elegir una oferta actual en el catálogo.",
      links: [browse],
    };
  if (!ordinal && original.length > 1)
    return {
      text: "¿Cuál de estas ofertas querés consultar? Decime su puesto o referencia.",
      links,
    };
  const job = jobs.find((j) => j.id === original[i]);
  if (!job)
    return {
      text: "Esa referencia no está disponible entre las ofertas actuales. Podés elegir otra en el catálogo.",
      links: [browse],
    };
  if (apply.test(topic) && job.status === "open")
    return {
      text:
        "Para postularte a " +
        job.title +
        ", completá el formulario de la oferta y revisá tus datos antes de enviarlo.",
      links: [
        {
          href: publicApplicationPath(job),
          label: "Postularme a " + job.title,
        },
      ],
    };
  if (fact.test(topic)) {
    const match = catalogIntent(fact.exec(topic)![1] + " puesto " + job.id, [
      job,
    ]).answer;
    if (match) return match;
  }
  return {
    text:
      job.status === "unverified"
        ? "La vigencia de esta oferta está pendiente de confirmación. Consultá los detalles en la ficha."
        : "Podés consultar las tareas y los requisitos publicados en la ficha de " +
          job.title +
          ".",
    links: [{ href: publicOfferPath(job), label: job.title }],
  };
}
