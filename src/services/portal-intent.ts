import type { Answer } from "./questions";

const overviewEnglish = [
  /^(?:(?:can|could) you )?(?:tell me (?:more )?about|explain|describe) (?:this|the|your) (?:website|site|portal)$/,
  /^(?:what (?:is|s) (?:this|the) (?:website|site|portal)(?: (?:about|for))?|how does (?:this|the) (?:website|site|portal) work|what can i do (?:here|on this (?:site|website|portal)))$/,
];
const overviewSpanish = [
  /^(?:contame|cuentame|hablame|explicame)(?: (?:algo|mas))? (?:sobre |de )?(?:esta|este|el|la) (?:pagina(?: web)?|web|sitio(?: web)?|portal)$/,
  /^(?:que es|para que (?:es|sirve)|como (?:funciona|se usa)|de que (?:se )?trata) (?:esta|este|el|la) (?:web|pagina(?: web)?|sitio(?: web)?|portal)(?: de empleo)?$/,
  /^que puedo hacer (?:aca|aqui|en (?:esta (?:pagina|web)|este sitio|este portal))$/,
];

const browseEnglish = [
  /^(?:looking for|i (?:want|need)(?: to (?:find|look for))?|(?:can you )?help me (?:find|look for)|(?:where|how) can i (?:find|look for)|show me|browse|find) (?:an? |some |the )?(?:jobs?|work|openings|vacancies|job (?:openings|listings|opportunities))$/,
  /^(?:what|which) (?:jobs|openings|vacancies) (?:are (?:available|open)|do you have)$/,
];
const browseSpanish = [
  /^(?:(?:quiero|quisiera|necesito|me gustaria)(?: (?:buscar|encontrar|conseguir|ver))?|estoy buscando|buscando|busco|buscar|conseguir|(?:donde|como) (?:puedo )?(?:buscar|encontrar|conseguir)|me ayudas a (?:buscar|encontrar)|mostrame|ver) (?:un |una |las |los )?(?:trabajos?|empleos?|laburo|vacantes?|ofertas?(?: (?:laborales|de (?:empleo|trabajo)))?)(?: (?:disponibles?|vigentes?|abiert[oa]s?))?$/,
  /^(?:quiero|necesito|me gustaria) trabajar$/,
];

// Correct the ambiguous Spanish word “trajo” only inside a job-seeking phrase.
export function normalizeSearch(q: string) {
  return q
    .replace(/^i (?:am|m) looking for /, "looking for ")
    .replace(/\b(buscar|busco|buscando|conseguir|encontrar|necesito) (un )?(?:trajo|tr ajo)\b/g, "$1 $2trabajo");
}

export function portalIntent(query: string): Answer | undefined {
  const q = query.replace(/^(?:hola |hi |hello )/, "").replace(/^(?:please |por favor )| (?:please|por favor)$/g, "");
  const english = overviewEnglish.some((pattern) => pattern.test(q));
  if (english || overviewSpanish.some((pattern) => pattern.test(q)))
    return {
      text: english
        ? "Empleo 3F helps people find jobs in Tres de Febrero. Browse openings, read the requirements and apply from a listing. You can also prepare your CV or sign up for email alerts."
        : "En Empleo 3F podés buscar trabajo en Tres de Febrero, consultar los requisitos de cada puesto y postularte desde su ficha. También podés preparar tu CV y recibir avisos por correo.",
      links: [
        { href: "/#ofertas", label: english ? "Browse job openings" : "Ver ofertas de empleo" },
        { href: "/ayuda/cv", label: english ? "Prepare your CV" : "Preparar mi CV" },
        { href: "/alertas", label: english ? "Get job alerts" : "Recibir alertas" },
      ],
    };
  const searchEnglish = browseEnglish.some((pattern) => pattern.test(q));
  if (searchEnglish || browseSpanish.some((pattern) => pattern.test(q)))
    return {
      text: searchEnglish
        ? "Browse job openings in Tres de Febrero and open a listing to see its requirements. If you tell me the role or locality you are looking for, I can search the listings for you."
        : "Consultá las ofertas de empleo en Tres de Febrero y abrí la ficha que te interese para ver los requisitos. Si me decís qué puesto buscás o en qué localidad te gustaría trabajar, puedo buscar coincidencias.",
      links: [{ href: "/#ofertas", label: searchEnglish ? "Browse job openings" : "Ver ofertas de empleo" }],
    };
}
