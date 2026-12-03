"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { CalendarInput, SelectInput } from "@/components/ui/ApplicationInputs";
import {
  applicationFieldError,
  birthDateMax,
} from "@/lib/application-validation";
import { MAX_CV, parseAnswers, type Job } from "@/lib/job-model";

import {
  applicationSteps as steps,
  applicationSections,
  type ApplicationField,
} from "@/lib/application-sections";
type Row = { label: string; value: string };
const labelStyle =
  "grid gap-2 text-xs font-semibold tracking-wide text-slate-700 uppercase";
const control =
  "min-h-11 w-full min-w-0 border-b border-slate-500 bg-slate-100 px-3 py-2 text-base font-normal tracking-normal text-slate-900 normal-case";
const primary =
  "inline-flex min-h-11 items-center justify-center rounded-full bg-navy px-6 py-2 text-sm font-semibold text-white disabled:opacity-60";
const secondary =
  "min-h-11 rounded-full border border-slate-400 px-5 text-sm font-semibold disabled:opacity-60";
const check = "flex min-h-10 items-center gap-3 text-sm";
function Question({
  field,
  jobTitle,
}: {
  field: ApplicationField;
  jobTitle: string;
}) {
  const { name, type, required, options } = field;
  const text = field.label + (required ? " *" : " (opcional)");
  const props = {
    id: "pregunta-" + name,
    name,
    required,
    label: required ? field.label : text,
  };
  if (type === "date")
    return (
      <CalendarInput
        {...props}
        max={/nacimiento/i.test(field.label) ? birthDateMax() : undefined}
      />
    );
  if (type === "select")
    return (
      <SelectInput
        {...props}
        options={options || []}
        autocomplete={field.autocomplete}
      />
    );
  if (type === "checkbox" && !options?.length)
    return (
      <label className={check}>
        <input
          className="size-4 accent-navy"
          name={name}
          type="checkbox"
          value="Sí"
          required={required}
        />
        {text}
      </label>
    );
  if (type === "radio" || type === "multiselect" || type === "checkbox") {
    return (
      <fieldset
        className="min-w-0 rounded border border-line px-4 py-2"
        data-required-group={required ? name : undefined}
      >
        <legend className="px-2 text-xs font-semibold tracking-wide uppercase">
          {text}
        </legend>
        {options?.map((option) => (
          <label className={check} key={option}>
            <input
              className="size-4 accent-navy"
              type={type === "radio" ? "radio" : "checkbox"}
              name={name}
              value={option}
              required={required && type === "radio"}
            />
            {option}
          </label>
        ))}
      </fieldset>
    );
  }
  if (type === "file")
    return (
      <div className="grid gap-2">
        <label className={labelStyle} htmlFor={"archivo-" + name}>
          {text}
        </label>
        <input
          id={"archivo-" + name}
          className={control}
          type="file"
          accept=".pdf,application/pdf"
          name={name}
          required
          aria-describedby={"ayuda-archivo-" + name}
        />
        <p id={"ayuda-archivo-" + name} className="text-xs text-slate-600">
          PDF de hasta 4 MB.
        </p>
        {name === "cv" && (
          <p className="text-sm text-slate-700">
            ¿Es tu primer CV o necesitás ayuda para armarlo?{" "}
            <a
              className="font-semibold text-navy underline underline-offset-2"
              href={
                "/ayuda?puesto=" + encodeURIComponent(jobTitle) + "#armar-cv"
              }
              target="_blank"
              rel="noopener noreferrer"
            >
              Guía para armar tu CV{" "}
              <ExternalLink
                size={14}
                aria-hidden
                className="inline align-baseline"
              />
              <span className="sr-only"> (se abre en otra pestaña)</span>
            </a>
          </p>
        )}
      </div>
    );
  return (
    <label className={labelStyle}>
      {text}
      {type === "textarea" ? (
        <textarea
          className={control}
          rows={4}
          name={name}
          required={required}
          maxLength={4000}
        />
      ) : (
        <input
          className={control}
          name={name}
          type={type}
          autoComplete={
            name === "name"
              ? "name"
              : name === "email"
                ? "email"
                : name === "phone"
                  ? "tel"
                  : undefined
          }
          maxLength={
            name === "name"
              ? 160
              : name === "email"
                ? 254
                : name === "phone"
                  ? 80
                  : 4000
          }
          required={required}
          step={type === "number" ? "any" : undefined}
        />
      )}
    </label>
  );
}

export function ApplyForm({
  job,
  revision,
}: {
  job: Pick<Job, "id" | "title" | "fields">;
  revision: number;
}) {
  const groups = applicationSections(job.fields);
  const [step, setStep] = useState(0),
    [error, setError] = useState(""),
    [rows, setRows] = useState<Row[]>([]),
    [sending, setSending] = useState(false),
    [done, setDone] = useState(false);
  const working = useRef(false),
    heading = useRef<HTMLHeadingElement>(null),
    visited = useRef(false);
  useEffect(() => {
    if (visited.current) heading.current?.focus();
  }, [step, done]);
  function move(to: number) {
    visited.current = true;
    setError("");
    setStep(to);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (working.current) return;
    const form = event.currentTarget,
      data = new FormData(form);
    setError("");
    if (step < 2) {
      const panel = form.querySelector<HTMLElement>(
        '[data-step="' + step + '"]',
      )!;
      for (const element of panel.querySelectorAll<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >("input,select,textarea")) {
        if (!element.reportValidity()) return;
        if (
          element.required &&
          element instanceof HTMLInputElement &&
          ["text", "tel", "email"].includes(element.type) &&
          !element.value.trim()
        ) {
          setError("Completá los campos obligatorios.");
          element.focus();
          return;
        }
      }
      for (const field of groups[step]) {
        const { type } = field;
        if (!["date", "email", "tel"].includes(type)) continue;
        const message = applicationFieldError(
          type,
          field.label,
          String(data.get(field.name) || ""),
        );
        if (message) {
          setError(message);
          panel
            .querySelector<HTMLElement>('[name="' + field.name + '"]')
            ?.focus();
          return;
        }
      }
      for (const group of panel.querySelectorAll<HTMLElement>(
        "[data-required-group]",
      )) {
        if (!data.getAll(group.dataset.requiredGroup!).length) {
          setError(
            "Elegí al menos una opción en «" +
              group.querySelector("legend")?.textContent +
              "».",
          );
          group.querySelector("input")?.focus();
          return;
        }
      }
      if (step === 1) {
        const cv = data.get("cv");
        if (!(cv instanceof File) || !cv.size || cv.size > MAX_CV) {
          setError("Adjuntá un CV en PDF de hasta 4 MB.");
          return;
        }
        working.current = true;
        setSending(true);
        try {
          const start = await cv.slice(0, 5).text(),
            end = await cv.slice(-2048).text();
          if (start !== "%PDF-" || !end.includes("%%EOF")) {
            setError("El archivo debe ser un PDF válido.");
            return;
          }
          parseAnswers(job.fields, data);
          setRows(
            groups.flat().map((f) => ({
              label: f.label,
              value:
                data
                  .getAll(f.name)
                  .map((v) => (typeof v === "string" ? v : v.name))
                  .filter(Boolean)
                  .join(" · ") || "Sin completar",
            })),
          );
        } catch (e) {
          setError(e instanceof Error ? e.message : "Revisá las respuestas.");
          return;
        } finally {
          working.current = false;
          setSending(false);
        }
      }
      move(step + 1);
      return;
    }
    working.current = true;
    setSending(true);
    try {
      const response = await fetch(
        "/api/ofertas/" + encodeURIComponent(job.id) + "/postular",
        { method: "POST", body: data },
      );
      const result = await response.json();
      if (!response.ok)
        throw Error(result.error || "No se pudo enviar la postulación.");
      setDone(true);
    } catch (e) {
      setError(
        e instanceof TypeError
          ? "No pudimos conectar. Tus datos siguen en el formulario."
          : e instanceof Error
            ? e.message
            : "No se pudo enviar.",
      );
    } finally {
      working.current = false;
      setSending(false);
    }
  }
  if (done)
    return (
      <section
        className="max-w-3xl rounded-lg border border-teal-200 bg-white p-6 sm:p-9"
        role="status"
      >
        <h2 ref={heading} tabIndex={-1} className="mb-3 text-2xl font-semibold">
          Postulación recibida
        </h2>
        <p>
          Recibimos tu postulación a {job.title} (Ref. {job.id}).
        </p>
        <Link href="/#ofertas" className="mt-4 inline-block underline">
          Volver a las ofertas
        </Link>
      </section>
    );
  return (
    <section className="max-w-3xl rounded-lg border border-[#bad7ca] bg-white p-5 shadow-sm sm:p-9 print:hidden">
      <ol
        aria-label="Pasos de la postulación"
        className="mb-6 grid grid-cols-3 gap-2 border-b border-line pb-4"
      >
        {steps.map((s, i) => (
          <li
            key={s}
            aria-current={i === step ? "step" : undefined}
            className={
              "flex items-start gap-1.5 text-xs sm:items-center sm:gap-2 sm:text-sm " +
              (i === step ? "font-bold text-navy" : "text-slate-600")
            }
          >
            <span
              aria-hidden
              className={
                "grid size-5 shrink-0 place-items-center rounded-full sm:size-6 " +
                (i === step ? "bg-navy text-white" : "bg-slate-100")
              }
            >
              {i + 1}
            </span>
            {s}
          </li>
        ))}
      </ol>
      <h2
        ref={heading}
        tabIndex={-1}
        className="mb-5 text-xl font-semibold sm:text-2xl"
      >
        <span className="sr-only">Paso {step + 1} de 3. </span>
        {steps[step]}
      </h2>
      <form onSubmit={submit} noValidate>
        <p className="mb-4 text-sm text-slate-700">
          Este portal de Vaca Inteligente guarda tus respuestas y tu CV para que
          los revise el equipo que administra el portal.
        </p>
        <input type="hidden" name="revision" value={revision} />
        {groups.map((group, i) => (
          <div
            key={i}
            data-step={i}
            hidden={step !== i}
            className={step === i ? "grid min-w-0 gap-5" : "hidden"}
          >
            {group.map((f) => (
              <Question field={f} key={f.name} jobTitle={job.title} />
            ))}
          </div>
        ))}
        {step === 2 && (
          <dl className="divide-y divide-line">
            {rows.map((r, i) => (
              <div key={i} className="grid gap-1 py-3 sm:grid-cols-2">
                <dt className="font-medium">{r.label}</dt>
                <dd className="min-w-0 text-slate-700 wrap-anywhere whitespace-pre-line">
                  {r.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
        {error && (
          <p role="alert" className="mt-4 text-sm text-red-800">
            {error}
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-5">
          {step > 0 && (
            <button
              type="button"
              disabled={sending}
              className={secondary}
              onClick={() => move(step - 1)}
            >
              Atrás
            </button>
          )}
          <button className={primary} type="submit" disabled={sending}>
            {sending
              ? "Procesando…"
              : step === 2
                ? "Enviar postulación"
                : step === 1
                  ? "Revisar respuestas"
                  : "Continuar"}
          </button>
        </div>
      </form>
    </section>
  );
}
