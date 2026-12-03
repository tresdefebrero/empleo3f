"use client";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { useTranslations } from "next-intl";
import { Button, ChoiceInput, Input, Textarea } from "@/components/ui/Controls";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Pencil,
} from "@/assets/icons";
import { label } from "@/components/municipal-styles";
import { HelpIllustration } from "@/assets/illustrations/HelpIllustration";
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
    art: "offer",
    title: "Experiencias y tareas",
    example:
      "En el almacén familiar armé pedidos y anoté las entregas en una planilla.",
    hint: "Pensá en una tarea concreta y cómo la hacías. También cuentan changas, proyectos y voluntariados.",
  },
  {
    key: "studies",
    art: "apply",
    title: "Estudios y cursos",
    example:
      "Secundario completo. Estoy cursando electricidad domiciliaria en un centro de formación profesional.",
    hint: "Indicá el nombre de la formación y si está completa, en curso o interrumpida.",
  },
  {
    key: "interests",
    art: "skill",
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

function StepProgress({ step }: { step: number }) {
  const names = ["Objetivo", "Trayectoria", "Resultado"];
  return (
    <ol
      aria-label="Avance del generador"
      className="mb-6 grid grid-cols-3 gap-2 sm:gap-4"
    >
      {names.map((name, index) => (
        <li
          key={name}
          aria-current={index === step ? "step" : undefined}
          className={
            "flex items-center gap-1.5 border-b-[3px] pb-2 text-xs sm:gap-2 sm:text-sm " +
            (index === step
              ? "border-blue font-bold text-navy"
              : index < step
                ? "border-teal-600 text-navy"
                : "border-line text-slate-600")
          }
        >
          <span
            aria-hidden
            className={
              "grid size-6 shrink-0 place-items-center rounded-full " +
              (index === step
                ? "bg-navy text-white"
                : index < step
                  ? "bg-mint text-navy"
                  : "bg-paper")
            }
          >
            {index < step ? (
              <Check size={14} />
            ) : index === 2 ? (
              <Copy size={13} />
            ) : (
              index + 1
            )}
          </span>
          {name}
        </li>
      ))}
    </ol>
  );
}

type ContextArt = "cv" | "search" | "offer" | "apply" | "skill";
const contextColors: Record<ContextArt, string> = {
  cv: "border-teal-600 bg-mint",
  search: "border-blue bg-[#e9f3fa]",
  offer: "border-[#bc821e] bg-[#fff5d9]",
  apply: "border-[#806da7] bg-[#f1edf8]",
  skill: "border-[#ba725c] bg-[#fbede8]",
};

function FieldRow({
  children,
  id,
  hint,
  example,
  art,
  active,
  onActive,
  row,
}: {
  children: ReactNode;
  id: string;
  hint: string;
  example: string;
  art: ContextArt;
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
        className={
          "mt-2 self-start rounded-lg border-l-4 px-4 py-3 text-sm leading-relaxed text-navy motion-safe:animate-portal-enter md:col-start-2 md:row-span-2 md:row-start-1 md:mt-0 md:p-5 " +
          contextColors[art]
        }
      >
        <HelpIllustration
          kind={art}
          className="float-right mb-1 ml-3 !w-12 md:float-none md:mb-3 md:ml-0 md:!w-20"
        />
        <Paragraph>{hint}</Paragraph>
        <Paragraph className="mt-2">
          <strong>Ejemplo.</strong> {example}
        </Paragraph>
      </aside>
    </div>
  );
}

export function CvGuide({ initialJob }: { initialJob: string }) {
  const t = useTranslations("cvGuide");
  const [step, setStep] = useState(0),
    [active, setActive] = useState("cv-ayuda-objetivo"),
    [goal, setGoal] = useState<CvGoal>("crear"),
    [job, setJob] = useState(initialJob);
  const [profile, setProfile] = useState({
      experience: "",
      studies: "",
      interests: "",
    }),
    [notice, setNotice] = useState<"copied" | "manual" | "">("");
  const heading = useRef<HTMLHeadingElement>(null),
    panel = useRef<HTMLDivElement>(null),
    direction = useRef(1),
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
    direction.current = next > step ? 1 : -1;
    setNotice("");
    setActive(next === 0 ? "cv-ayuda-objetivo" : "ayuda-cv-experience");
    setStep(next);
  }
  useEffect(() => {
    if (!navigated.current) return;
    heading.current?.focus();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const offset = 9 * direction.current;
    const start = window.matchMedia("(min-width: 48rem)").matches
      ? `translateX(${offset}px)`
      : `translateY(${offset}px)`;
    const animation = panel.current?.animate(
      [
        { opacity: 0.55, transform: start },
        { opacity: 1, transform: "none" },
      ],
      { duration: 180, easing: "ease-out" },
    );
    return () => animation?.cancel();
  }, [step]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setNotice("copied");
    } catch {
      output.current?.focus();
      output.current?.select();
      setNotice("manual");
    }
  }
  return (
    <section
      id="generador-cv"
      aria-labelledby="generador-cv-title"
      className="scroll-mt-6 overflow-hidden rounded-xl border border-line bg-white text-navy"
    >
      <header className="flex items-center justify-between gap-3 border-b border-teal-200 bg-mint p-5 sm:gap-6 sm:p-7">
        <div className="min-w-0">
          <Heading as="h2"
            id="generador-cv-title"
            className="text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            ¿Una ayuda para armar tu CV con IA?
          </Heading>
          <Paragraph className="mt-2 max-w-prose leading-relaxed">
            En dos pasos podés preparar una instrucción para copiar y pegar en
            el asistente que elijas.
          </Paragraph>
        </div>
        <HelpIllustration kind="cv" className="!w-16 sm:!w-28" />
      </header>
      <div className="p-4 sm:p-7">
        <StepProgress step={step} />
        <div ref={panel} key={step}>
          <Heading as="h3"
            tabIndex={-1}
            ref={heading}
            className="mb-4 scroll-mt-5 text-xl font-semibold sm:text-2xl"
          >
            <span className="sr-only">
              {step < 2 ? "Paso " + (step + 1) + " de 2. " : "Resultado. "}
            </span>
            {headings[step]}
          </Heading>
          {step < 2 ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                move(step + 1);
              }}
            >
              <Paragraph className="mb-5 max-w-prose text-sm leading-relaxed text-slate-700">
                La instrucción se arma en este navegador. Omití DNI, domicilio,
                teléfono y correo. Vos decidís qué copiar y con quién
                compartirlo.
              </Paragraph>
              <div className="grid gap-y-5 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:gap-x-7">
                {step === 0 ? (
                  <>
                    <FieldRow
                      active={active}
                      onActive={setActive}
                      row={0}
                      art="cv"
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
                              className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-md border border-line px-3 py-2 has-checked:border-blue has-checked:bg-mint/60 motion-safe:transition-colors"
                            >
                              <ChoiceInput
                                type="radio"
                                name="objetivo-cv"
                                checked={goal === key}
                                onChange={() => setGoal(key)}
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
                      art="search"
                      id="cv-ayuda-puesto"
                      hint="Podés poner un puesto del portal o el tipo de trabajo que buscás. Si todavía no lo sabés, dejalo vacío."
                      example="Auxiliar de depósito."
                    >
                      <label className={label} htmlFor="cv-puesto">
                        Puesto que te interesa (opcional)
                      </label>
                      <Input
                        id="cv-puesto"
                        aria-describedby="cv-ayuda-puesto"
                        className="mt-2 w-full"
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
                      art={f.art}
                      id={"ayuda-cv-" + f.key}
                      hint={f.hint}
                      example={f.example}
                    >
                      <label htmlFor={"cv-" + f.key} className={label}>
                        {f.title} (opcional)
                      </label>
                      <Textarea
                        id={"cv-" + f.key}
                        className="mt-2 w-full"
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
                  <Button
                    variant="secondary"
                    type="button"
                    className="mr-auto"
                    onClick={() => move(0)}
                  >
                    <ArrowLeft size={16} aria-hidden />
                    {t("back")}
                  </Button>
                )}
                <Button type="submit">
                  {step === 0 ? t("next") : t("generate")}
                  <ArrowRight size={16} aria-hidden />
                </Button>
              </div>
            </form>
          ) : (
            <>
              <div className="flex items-center gap-3 rounded-lg border-l-4 border-teal-600 bg-mint p-3 sm:p-4">
                <HelpIllustration kind="assistant" className="!w-14 sm:!w-20" />
                <Paragraph className="text-sm leading-relaxed sm:text-base">
                  {t("copyHint")}
                </Paragraph>
              </div>
              <label className={label + " mt-4"} htmlFor="cv-instruccion">
                {t("copyLabel")}
              </label>
              <Textarea
                id="cv-instruccion"
                ref={output}
                readOnly
                rows={10}
                className="mt-2 w-full resize-y bg-paper leading-relaxed"
                value={prompt}
              />
              <div className="mt-4 flex flex-wrap gap-3">
                <Button type="button" onClick={copy}>
                  {notice === "copied" ? (
                    <Check size={16} aria-hidden />
                  ) : (
                    <Copy size={16} aria-hidden />
                  )}
                  {notice === "copied" ? t("copied") : t("copy")}
                </Button>
                <Button
                  variant="secondary"
                  type="button"
                  onClick={() => move(1)}
                >
                  <Pencil size={16} aria-hidden />
                  {t("edit")}
                </Button>
              </div>
              <Paragraph
                role="status"
                className={
                  notice
                    ? "mt-3 rounded-lg bg-mint px-4 py-3 text-sm font-medium text-navy motion-safe:animate-portal-enter"
                    : "sr-only"
                }
              >
                {notice === "copied"
                  ? t("copiedHint")
                  : notice === "manual"
                    ? t("manualCopy")
                    : ""}
              </Paragraph>
              <div className="mt-6 border-t border-line pt-4">
                <Paragraph className="max-w-prose text-sm leading-relaxed">
                  {t("reviewHint")}
                </Paragraph>
                <div className="mt-2 flex flex-wrap gap-x-5">
                  {providers.map(([name, href]) => (
                    <Link navigation="native"
                      key={name}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="inline" className="inline-flex min-h-11 items-center gap-1"
                    >
                      {name}
                      <ExternalLink aria-hidden size={14} />
                      <span className="sr-only"> (abre en otra pestaña)</span>
                    </Link>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
