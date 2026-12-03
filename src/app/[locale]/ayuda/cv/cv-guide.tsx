"use client";
import { useRef, useState } from "react";
import { Copy, ExternalLink } from "lucide-react";
import {
  control,
  focus,
  label,
  link,
  primary,
} from "@/components/municipal-styles";
import { cvPrompt, type CvGoal } from "@/lib/cv-guidance";

const goals = [
  ["crear", "Armar mi primer CV"],
  ["adaptar", "Adaptar un CV al puesto"],
  ["revisar", "Revisar un CV existente"],
] as const;
const examples = [
  [
    "Atención al público",
    "Atendí consultas por WhatsApp y en el mostrador, cobré con tarjeta y cerré la caja al final del turno.",
  ],
  [
    "Depósito y logística",
    "Preparé pedidos con la lista de productos, controlé las cantidades y avisé cuando faltaba mercadería.",
  ],
  [
    "Primer empleo",
    "Organicé con dos compañeros una feria escolar. Registré los pedidos en una planilla y entregué los productos vendidos.",
  ],
];
const assistants = [
  ["ChatGPT", "https://chatgpt.com/"],
  ["Claude", "https://claude.ai/"],
  ["Gemini", "https://gemini.google.com/"],
];
export function CvGuide({ initialJob }: { initialJob: string }) {
  const [goal, setGoal] = useState<CvGoal>("crear");
  const [job, setJob] = useState(initialJob);
  const [experience, setExperience] = useState("");
  const [studies, setStudies] = useState("");
  const [interests, setInterests] = useState("");
  const [notice, setNotice] = useState("");
  const output = useRef<HTMLTextAreaElement>(null);
  const prompt = cvPrompt(goal, job, experience, studies, interests);
  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setNotice(
        "Instrucción copiada. Ya podés pegarla en el asistente que elijas.",
      );
    } catch {
      output.current?.focus();
      output.current?.select();
      setNotice(
        "Seleccionamos la instrucción. Usá la opción Copiar de tu dispositivo.",
      );
    }
  }
  return (
    <div className="space-y-10 sm:space-y-14">
      <section
        id="contenido-cv"
        aria-labelledby="contenido-cv-title"
        className="scroll-mt-6"
      >
        <h2
          id="contenido-cv-title"
          className="mb-3 text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          Qué incluir en tu CV
        </h2>
        <p className="max-w-prose leading-relaxed">
          Leé las tareas del aviso y elegí dos o tres experiencias que se
          relacionen con el puesto. También cuentan los trabajos por tu cuenta,
          las prácticas y las actividades en tu barrio o en la escuela.
        </p>
        <ol className="my-6 max-w-3xl list-decimal space-y-4 pl-6 leading-relaxed marker:font-bold marker:text-blue">
          <li>
            <strong>Presentate.</strong> Escribí tu nombre, localidad, teléfono
            y correo en tu CV final. Sumá dos líneas sobre el puesto que buscás
            y qué sabés hacer.
          </li>
          <li>
            <strong>Contá qué hiciste.</strong> Para cada experiencia, indicá el
            lugar, las fechas y tus tareas. Empezá por la más reciente y usá
            ejemplos que puedas explicar en una entrevista.
          </li>
          <li>
            <strong>Agregá estudios y herramientas.</strong> Incluí el curso o
            la carrera, la institución y si los estudios están en curso,
            completos o interrumpidos.
          </li>
          <li>
            <strong>Revisá el archivo.</strong> Comprobá que el teléfono y el
            correo sean correctos, exportá el CV como PDF y abrilo desde tu
            celular. El portal acepta archivos de hasta 4 MB.
          </li>
        </ol>
        <details
          className={
            "mb-6 max-w-3xl rounded-lg border border-line bg-white px-4 " +
            focus
          }
        >
          <summary className="cursor-pointer py-3 font-semibold">
            Ver ejemplos de cómo describir una experiencia
          </summary>
          <dl className="space-y-3 pb-4">
            {examples.map(([name, text]) => (
              <div key={name}>
                <dt className="font-semibold">{name}</dt>
                <dd className="mt-1 leading-relaxed">“{text}”</dd>
              </div>
            ))}
          </dl>
        </details>
      </section>
      <section
        id="generador-cv"
        aria-labelledby="generador-cv-title"
        className="scroll-mt-6 rounded-xl border border-line bg-white p-4 sm:p-7 lg:p-9"
      >
        <h2
          id="generador-cv-title"
          className="text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          Prepará una instrucción para un asistente de IA
        </h2>
        <p className="my-3 max-w-prose leading-relaxed">
          Elegí qué querés hacer y completá sólo lo que quieras compartir. La
          instrucción se arma en este navegador. Omití DNI, domicilio, teléfono
          y correo. Vos decidís si copiás el texto y dónde pegarlo.
        </p>
        <div className="my-5 max-w-3xl border-l-4 border-aqua pl-4">
          <h3 className="font-semibold">Ejemplos de qué pedirle a la IA</h3>
          <p className="mt-2 leading-relaxed">
            “Quiero postularme como auxiliar de depósito. Preparé pedidos en un
            almacén familiar y usé una planilla para controlar el stock. ¿Cómo
            resumo esas tareas en dos frases para mi CV?”
          </p>
          <p className="mt-2 leading-relaxed">
            “Busco mi primer empleo en un taller. Terminé la secundaria y
            arreglo bicicletas en mi tiempo libre. Haceme tres preguntas para
            escribir mi presentación sin atribuirme experiencia profesional.”
          </p>
        </div>
        <div
          onChange={() => setNotice("")}
          className="grid gap-6 lg:grid-cols-2"
        >
          <div className="grid content-start gap-4">
            <label className={label}>
              ¿Qué necesitás?
              <select
                className={control}
                value={goal}
                onChange={(e) => setGoal(e.target.value as CvGoal)}
              >
                {goals.map(([id, title]) => (
                  <option key={id} value={id}>
                    {title}
                  </option>
                ))}
              </select>
            </label>
            <label className={label}>
              Puesto de interés (opcional)
              <input
                className={control}
                value={job}
                maxLength={180}
                placeholder="Ej. Auxiliar de depósito"
                onChange={(e) => setJob(e.target.value)}
              />
            </label>
            <label className={label}>
              Experiencias y tareas (opcional)
              <textarea
                className={control}
                rows={2}
                maxLength={2500}
                value={experience}
                placeholder="Ej. Preparé pedidos y controlé el stock."
                onChange={(e) => setExperience(e.target.value)}
              />
            </label>
            <label className={label}>
              Estudios y cursos (opcional)
              <textarea
                className={control}
                rows={2}
                maxLength={2500}
                value={studies}
                placeholder="Ej. Secundario completo y curso de Excel en curso."
                onChange={(e) => setStudies(e.target.value)}
              />
            </label>
            <label className={label}>
              Intereses y hobbies (opcional)
              <textarea
                className={control}
                rows={2}
                maxLength={2500}
                value={interests}
                placeholder="Ej. Arreglo bicicletas y me interesa trabajar en un taller."
                onChange={(e) => setInterests(e.target.value)}
              />
            </label>
          </div>
          <div className="min-w-0 rounded-lg bg-mint p-4 sm:p-5">
            <label className={label} htmlFor="cv-instruccion">
              Tu instrucción
            </label>
            <textarea
              id="cv-instruccion"
              ref={output}
              className={
                control +
                " mt-2 resize-y border border-line bg-white leading-relaxed"
              }
              readOnly
              rows={13}
              value={prompt}
            />
            <button type="button" className={primary + " mt-4"} onClick={copy}>
              <Copy size={17} aria-hidden />
              Copiar instrucción
            </button>
            <p role="status" className="mt-2 text-sm empty:hidden">
              {notice}
            </p>
            <p className="mt-5 text-sm">
              Abrí un asistente y pegá la instrucción en un chat nuevo. Los tres
              ofrecen acceso gratuito con límites de uso.
            </p>
            <div className="mt-1 flex flex-wrap gap-x-5">
              {assistants.map(([name, url]) => (
                <a
                  key={name}
                  className={link + " inline-flex min-h-11 items-center gap-1"}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {name}
                  <ExternalLink size={14} aria-hidden />
                  <span className="sr-only"> (abre en otra pestaña)</span>
                </a>
              ))}
            </div>
            <p className="mt-1 text-sm">
              Revisá que cada frase de la respuesta describa algo que realmente
              hiciste antes de sumarla a tu CV.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
