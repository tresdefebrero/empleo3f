import { Lightbulb } from "lucide-react";

const help = {
  title: [
    "Puesto",
    "Usá un título que la persona pueda reconocer al buscar trabajo.",
    "Auxiliar de administración",
  ],
  organization: [
    "Empresa u organización",
    "Indicá el nombre con el que se identifica la organización que ofrece el puesto.",
    "Cooperativa de Servicios Caseros",
  ],
  description: [
    "Tareas del puesto",
    "Nombrá las tareas principales y cómo se organiza una jornada habitual.",
    "Atender consultas, registrar pedidos y coordinar entregas de lunes a viernes.",
  ],
  location: [
    "Lugar de trabajo",
    "Elegí la localidad del puesto y, si la conocés, agregá la dirección. Para trabajo remoto, elegí «No aplica (remoto)».",
    "Ciudadela, a cuatro cuadras de la estación.",
  ],
  modality: [
    "Modalidad de trabajo",
    "Elegí la modalidad que mejor refleje cómo se va a trabajar.",
    "Híbrida: tres días en la oficina y dos desde casa.",
  ],
  quickRequirements: [
    "Requisitos del puesto",
    "Elegí las condiciones necesarias para realizar las tareas.",
    "Para un puesto de reparto puede hacer falta una licencia de conducir vigente.",
  ],
  requirements: [
    "Otros requisitos",
    "Aclarar el nivel o la experiencia necesaria ayuda a decidir si postularse.",
    "Para preparar pedidos con un autoelevador (clark), detallá qué experiencia necesita la persona.",
  ],
  screeningQuestions: [
    "Preguntas para postulantes",
    "Preguntá por una situación concreta relacionada con el trabajo.",
    "¿Cómo organizarías las entregas si llegan dos pedidos urgentes al mismo tiempo?",
  ],
  inclusion: [
    "Inclusión y accesibilidad",
    "Indicá qué puede ofrecer la organización durante la selección.",
    "Entrevista por videollamada o en un espacio con acceso sin escalones.",
  ],
  contact: [
    "Contacto",
    "La persona responsable de la búsqueda debe poder abrir el enlace de confirmación que llegará por correo y atender consultas por teléfono.",
    "Un correo de selección que revises todos los días y un teléfono con código de área.",
  ],
} as const;

export type HelpTopic = keyof typeof help;
export function topicFromTarget(target: EventTarget | null) {
  if (!(target instanceof Element)) return;
  const value = target.closest<HTMLElement>("[data-help]")?.dataset.help;
  if (value && Object.hasOwn(help, value)) return value as HelpTopic;
}
export function JobProposalHelp({ topic }: { topic: HelpTopic }) {
  const [title, tip, example] = help[topic];
  return (
    <aside
      aria-label="Ayuda para completar la búsqueda"
      className="sticky top-6 hidden self-start rounded-lg border border-line bg-white p-5 lg:col-start-2 lg:row-start-1 lg:block"
    >
      <h2 className="flex items-center gap-2 text-lg font-semibold text-navy">
        <Lightbulb aria-hidden size={20} />
        Guía para completar la oferta
      </h2>
      <div
        key={topic}
        className="mt-4 border-l-4 border-aqua pl-4 motion-safe:animate-portal-enter"
      >
        <h3 className="text-base font-semibold text-navy">{title}</h3>
        <p className="mt-1 text-sm leading-relaxed">{tip}</p>
        <p className="mt-3 rounded bg-mint px-3 py-2 text-sm leading-relaxed">
          <strong className="block text-xs font-semibold text-navy">
            Ejemplo
          </strong>
          {example}
        </p>
      </div>
    </aside>
  );
}
