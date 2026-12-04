import type { AssistantAnswer as Answer } from "@/types/assistant/contracts";
import { employerLinks } from "@/constants/navigation/employment";
import { defaultMessages } from "@/i18n/messages";
import { offersHref, alertsHref } from "@/constants/home-sections";
import {
  overviewEnglish,
  overviewSpanish,
  browseEnglish,
  browseSpanish,
} from "@/constants/assistant/intent";

// Correct the ambiguous Spanish word “trajo” only inside a job-seeking phrase.
export function normalizeSearch(q: string) {
  return q
    .replace(/^i (?:am|m) looking for /, "looking for ")
    .replace(
      /\b(buscar|busco|buscando|conseguir|encontrar|necesito) (un )?(?:trajo|tr ajo)\b/g,
      "$1 $2trabajo",
    );
}

export function portalIntent(query: string): Answer | undefined {
  const q = query
    .replace(/^(?:hola |hi |hello )/, "")
    .replace(/^(?:please |por favor )| (?:please|por favor)$/g, "");
  if (/^(?:(?:programa|inscripcion (?:al programa|a)) )?mi primer empleo$/.test(q)) {
    const program = defaultMessages.employers.programs.firstJob;
    return { text: program.body, links: [{ href: employerLinks.firstJob, label: program.action }] };
  }
  const english = overviewEnglish.some((pattern) => pattern.test(q));
  if (english || overviewSpanish.some((pattern) => pattern.test(q)))
    return {
      text: english
        ? "Empleo 3F helps people find jobs in Tres de Febrero. Browse openings, read the requirements and apply from a listing. You can also prepare your CV or sign up for email alerts."
        : "En Empleo 3F podés buscar trabajo en Tres de Febrero, consultar los requisitos de cada puesto y postularte desde su ficha. También podés preparar tu CV y recibir avisos por correo.",
      links: [
        {
          href: offersHref,
          label: english ? "Browse job openings" : "Ver ofertas de empleo",
        },
        {
          href: "/ayuda/cv",
          label: english ? "Prepare your CV" : "Preparar mi CV",
        },
        {
          href: alertsHref,
          label: english ? "Get job alerts" : "Recibir alertas",
        },
      ],
    };
  const searchEnglish = browseEnglish.some((pattern) => pattern.test(q));
  if (searchEnglish || browseSpanish.some((pattern) => pattern.test(q)))
    return {
      text: searchEnglish
        ? "Browse job openings in Tres de Febrero and open a listing to see its requirements. If you tell me the role or locality you are looking for, I can search the listings for you."
        : "Consultá las ofertas de empleo en Tres de Febrero y abrí la ficha que te interese para ver los requisitos. Si me decís qué puesto buscás o en qué localidad te gustaría trabajar, puedo buscar coincidencias.",
      links: [
        {
          href: offersHref,
          label: searchEnglish
            ? "Browse job openings"
            : "Ver ofertas de empleo",
        },
      ],
    };
}
