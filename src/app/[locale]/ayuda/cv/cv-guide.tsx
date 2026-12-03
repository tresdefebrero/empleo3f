"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Pencil,
} from "lucide-react";
import {
  control,
  label,
  link,
  primary,
  secondary,
} from "@/components/municipal-styles";
import { cvPrompt, type CvGoal } from "@/lib/cv-guidance";

const goals = [
  [
    "crear",
    "Armar mi primer CV",
    "Podés empezar con lo que hiciste en la escuela, por tu cuenta o en tu barrio.",
  ],
  [
    "adaptar",
    "Adaptar un CV al puesto",
    "Usá el nombre del puesto del aviso para destacar las tareas que tengan relación.",
  ],
  [
    "revisar",
    "Revisar un CV existente",
    "Podés pedir mejoras en el orden o la redacción de las experiencias que ya incluiste.",
  ],
] as const;
const background = [
  {
    key: "experience",
    title: "Experiencias y tareas",
    example:
      "En el almacén familiar armé pedidos y anoté las entregas en una planilla.",
    hint: "Pensá en una tarea concreta y cómo la hacías. También cuentan changas, proyectos y voluntariados.",
  },
  {
    key: "studies",
    title: "Estudios y cursos",
    example:
      "Secundario completo. Estoy cursando electricidad domiciliaria en un centro de formación profesional.",
    hint: "Indicá el nombre de la formación y si está completa, en curso o interrumpida.",
  },
  {
    key: "interests",
    title: "Intereses y hobbies",
    example: "Arreglo bicicletas y aprendí a cambiar frenos y ajustar cadenas.",
    hint: "Elegí un interés que muestre una habilidad relacionada con el puesto.",
  },
] as const;
const providers = [
  ["ChatGPT", "https://chatgpt.com/"],
  ["Claude", "https://claude.ai/"],
  ["Gemini", "https://gemini.google.com/"],
] as const;
const headings = [
  "Elegí tu objetivo y el puesto",
  "Contá algo de tu trayectoria",
  "Tu instrucción está lista",
];

function FieldRow({
  children,
  id,
  hint,
  example,
  active,
  onActive,
  row,
}: {
  children: ReactNode;
  id: string;
  hint: string;
  example: string;
  active: string;
  onActive: (id: string) => void;
  row: number;
}) {
  return (
    <div className="min-w-0 md:contents">
      <div
        className={
          "min-w-0 md:col-start-1 " +
          ["md:row-start-1", "md:row-start-2", "md:row-start-3"][row]
        }
        onFocusCapture={() => onActive(id)}
      >
        {children}
      </div>
      <aside
        id={id}
        hidden={active !== id}
        className="mt-2 md:mt-0 md:col-start-2 md:row-start-1 md:row-span-2 self-start rounded-lg border-l-4 border-aqua bg-mint/60 px-4 py-3 text-sm leading-relaxed text-navy"
      >
        <p>{hint}</p>
        <p className="mt-2">
          <strong>Ejemplo.</strong> {example}
        </p>
      </aside>
    </div>
  );
}

export function CvGuide({ initialJob }: { initialJob: string }) {
  const [step, setStep] = useState(0),
    [active, setActive] = useState("cv-ayuda-objetivo"),
    [goal, setGoal] = useState<CvGoal>("crear"),
    [job, setJob] = useState(initialJob);
  const [profile, setProfile] = useState({
      experience: "",
      studies: "",
      interests: "",
    }),
    [notice, setNotice] = useState("");
  const heading = useRef<HTMLHeadingElement>(null),
    output = useRef<HTMLTextAreaElement>(null),
    navigated = useRef(false);
  const prompt = cvPrompt(
    goal,
    job,
    profile.experience,
    profile.studies,
    profile.interests,
  );
  function move(next: number) {
    navigated.current = true;
    setNotice("");
    setActive(next === 0 ? "cv-ayuda-objetivo" : "ayuda-cv-experience");
    setStep(next);
  }
  useEffect(() => {
    if (navigated.current) heading.current?.focus();
  }, [step]);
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
    <section
      id="generador-cv"
      aria-labelledby="generador-cv-title"
      className="scroll-mt-6 overflow-hidden rounded-xl border border-line bg-white text-navy"
    >
      <header className="bg-mint p-5 sm:p-7">
        <h2
          id="generador-cv-title"
          className="text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          ¿Una ayuda para armar tu CV con IA?
        </h2>
        <p className="mt-2 max-w-prose leading-relaxed">
          En dos pasos podés preparar una instrucción para copiar y pegar en el
          asistente que elijas.
        </p>
      </header>
      <div className="p-4 sm:p-7">
        <ol
          aria-label="Avance del generador"
          className="mb-6 flex flex-wrap gap-x-4 gap-y-2 border-b border-line pb-4 text-xs sm:text-sm"
        >
          {["Objetivo", "Trayectoria", "Resultado"].map((name, i) => (
            <li
              key={name}
              aria-current={i === step ? "step" : undefined}
              className={
                "flex items-center gap-1.5 " +
                (i === step ? "font-bold" : "text-slate-600")
              }
            >
              <span
                aria-hidden
                className={
                  "grid size-6 place-items-center rounded-full " +
                  (i === step ? "bg-navy text-white" : "bg-mint text-navy")
                }
              >
                {i < step ? <Check size={14} /> : i === 2 ? "✓" : i + 1}
              </span>
              {name}
            </li>
          ))}
        </ol>
        <h3
          tabIndex={-1}
          ref={heading}
          className="mb-4 scroll-mt-5 text-xl font-semibold sm:text-2xl"
        >
          <span className="sr-only">
            {step < 2 ? "Paso " + (step + 1) + " de 2. " : "Resultado. "}
          </span>
          {headings[step]}
        </h3>
        {step < 2 ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              move(step + 1);
            }}
          >
            <p className="mb-5 max-w-prose text-sm leading-relaxed text-slate-700">
              La instrucción se arma en este navegador. Omití DNI, domicilio,
              teléfono y correo. Vos decidís qué copiar y con quién compartirlo.
            </p>
            <div className="grid gap-y-5 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:gap-x-7">
              {step === 0 ? (
                <>
                  <FieldRow
                    active={active}
                    onActive={setActive}
                    row={0}
                    id="cv-ayuda-objetivo"
                    hint={goals.find((g) => g[0] === goal)![2]}
                    example={
                      goal === "crear"
                        ? "Ayudame a describir mi primer proyecto."
                        : goal === "adaptar"
                          ? "¿Qué tareas de mi experiencia puedo destacar para este puesto?"
                          : "¿Qué parte de mi CV podría explicar mejor?"
                    }
                  >
                    <fieldset aria-describedby="cv-ayuda-objetivo">
                      <legend className={label}>¿Qué querés hacer?</legend>
                      <div className="mt-2 grid gap-1">
                        {goals.map(([key, text]) => (
                          <label
                            key={key}
                            className="flex min-h-10 cursor-pointer items-center gap-2.5"
                          >
                            <input
                              type="radio"
                              name="objetivo-cv"
                              checked={goal === key}
                              onChange={() => setGoal(key)}
                              className="size-4 accent-navy"
                            />
                            {text}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  </FieldRow>
                  <FieldRow
                    active={active}
                    onActive={setActive}
                    row={1}
                    id="cv-ayuda-puesto"
                    hint="Podés poner un puesto del portal o el tipo de trabajo que buscás. Si todavía no lo sabés, dejalo vacío."
                    example="Auxiliar de depósito."
                  >
                    <label className={label} htmlFor="cv-puesto">
                      Puesto que te interesa (opcional)
                    </label>
                    <input
                      id="cv-puesto"
                      aria-describedby="cv-ayuda-puesto"
                      className={control + " mt-2 w-full"}
                      maxLength={180}
                      value={job}
                      onChange={(e) => setJob(e.target.value)}
                    />
                  </FieldRow>
                </>
              ) : (
                background.map((f, index) => (
                  <FieldRow
                    active={active}
                    onActive={setActive}
                    row={index}
                    key={f.key}
                    id={"ayuda-cv-" + f.key}
                    hint={f.hint}
                    example={f.example}
                  >
                    <label htmlFor={"cv-" + f.key} className={label}>
                      {f.title} (opcional)
                    </label>
                    <textarea
                      id={"cv-" + f.key}
                      className={control + " mt-2 w-full"}
                      aria-describedby={"ayuda-cv-" + f.key}
                      rows={3}
                      maxLength={2500}
                      value={profile[f.key]}
                      onChange={(e) =>
                        setProfile({ ...profile, [f.key]: e.target.value })
                      }
                    />
                  </FieldRow>
                ))
              )}
            </div>
            <div className="mt-5 flex flex-wrap justify-end gap-3">
              {step === 1 && (
                <button
                  type="button"
                  className={secondary + " mr-auto"}
                  onClick={() => move(0)}
                >
                  <ArrowLeft size={16} aria-hidden />
                  Atrás
                </button>
              )}
              <button type="submit" className={primary}>
                {step === 0 ? "Continuar" : "Generar instrucción"}
                <ArrowRight size={16} aria-hidden />
              </button>
            </div>
          </form>
        ) : (
          <>
            <label className={label} htmlFor="cv-instruccion">
              Instrucción para copiar
            </label>
            <textarea
              id="cv-instruccion"
              ref={output}
              readOnly
              rows={10}
              className={
                control + " mt-2 w-full resize-y bg-paper leading-relaxed"
              }
              value={prompt}
            />
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" className={primary} onClick={copy}>
                <Copy size={16} aria-hidden />
                Copiar instrucción
              </button>
              <button
                type="button"
                className={secondary}
                onClick={() => move(1)}
              >
                <Pencil size={16} aria-hidden />
                Editar respuestas
              </button>
            </div>
            <p role="status" className="mt-2 text-sm empty:hidden">
              {notice}
            </p>
            <div className="mt-6 border-t border-line pt-4">
              <p className="max-w-prose text-sm leading-relaxed">
                Abrí un chat nuevo y pegá tu instrucción. Antes de usar la
                respuesta en tu CV, comprobá que las tareas, fechas y estudios
                sean correctos.
              </p>
              <div className="mt-2 flex flex-wrap gap-x-5">
                {providers.map(([name, href]) => (
                  <a
                    key={name}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={
                      link + " inline-flex min-h-11 items-center gap-1"
                    }
                  >
                    {name}
                    <ExternalLink aria-hidden size={14} />
                    <span className="sr-only"> (abre en otra pestaña)</span>
                  </a>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
