"use client";
import type { ApplicationField } from "@/types/applications/application-sections";
import type { Row } from "@/types/applications/form";
import type { Job } from "@/types/offers/offer";
import { offersHref } from "@/constants/home-sections";
import { apiMessage, fetchJson } from "@/lib/api/client";
import { applicationReceipt } from "@/schemas/applications/receipt";
import { Label } from "@/components/ui/Label";
import { Form } from "@/components/ui/FormLayout";
import { MAX_CV, applicationSteps as steps } from "@/constants/application";

import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { useTranslations } from "next-intl";
import { Button, ChoiceInput, Input, Textarea } from "@/components/ui/Controls";

import { useEffect, useRef, useState, type FormEvent } from "react";

import { ExternalLink } from "@/assets/icons";
import { CalendarInput, SelectInput } from "@/components/ui/ApplicationInputs";
import {
  applicationFieldError,
  birthDateMax,
} from "@/lib/applications/application-validation";
import { parseAnswers } from "@/lib/offers/job-model";

import { applicationSections } from "@/lib/applications/application-sections";

function Question({
  field,
  jobTitle,
}: {
  field: ApplicationField;
  jobTitle: string;
}) {
  const t = useTranslations("application");
  const { name, type, required, options } = field;
  const text = field.label + (required ? " *" : " " + t("optional"));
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
      <Label variant="choiceRow">
        <ChoiceInput name={name} value="Sí" required={required} />
        {text}
      </Label>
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
          <Label variant="choiceRow" key={option}>
            <ChoiceInput
              type={type === "radio" ? "radio" : "checkbox"}
              name={name}
              value={option}
              required={required && type === "radio"}
            />
            {option}
          </Label>
        ))}
      </fieldset>
    );
  }
  if (type === "file")
    return (
      <div className="grid gap-2">
        <Label variant="application" htmlFor={"archivo-" + name}>
          {text}
        </Label>
        <Input
          id={"archivo-" + name}
          type="file"
          accept=".pdf,application/pdf"
          name={name}
          required
          aria-describedby={"ayuda-archivo-" + name}
        />
        <Paragraph id={"ayuda-archivo-" + name} variant="helper">
          {t("pdfHint")}
        </Paragraph>
        {name === "cv" && (
          <Paragraph variant="detail">
            {t("cvQuestion")}{" "}
            <Link
              className="font-semibold text-navy underline underline-offset-2"
              href={"/ayuda/cv?puesto=" + encodeURIComponent(jobTitle)}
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
            </Link>
          </Paragraph>
        )}
      </div>
    );
  return (
    <Label variant="application">
      {text}
      {type === "textarea" ? (
        <Textarea rows={4} name={name} required={required} maxLength={4000} />
      ) : (
        <Input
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
    </Label>
  );
}

export function ApplyForm({
  job,
  revision,
}: {
  job: Pick<Job, "id" | "title" | "fields">;
  revision: number;
}) {
  const t = useTranslations("application");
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
      await fetchJson(
        "/api/ofertas/" + encodeURIComponent(job.id) + "/postular",
        { method: "POST", body: data },
        applicationReceipt,
        t("sendError"),
      );
      setDone(true);
    } catch (error) {
      setError(apiMessage(error, t("networkError")));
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
        <Heading
          as="h2"
          ref={heading}
          tabIndex={-1}
          variant="subsection"
          className="mb-3"
        >
          {t("received")}
        </Heading>
        <Paragraph>
          {t("receivedFor", { title: job.title, id: job.id })}
        </Paragraph>
        <Link href={offersHref} className="mt-4 inline-block underline">
          {t("backToOffers")}
        </Link>
      </section>
    );
  return (
    <section className="max-w-3xl rounded-lg border border-[#bad7ca] bg-white p-5 shadow-sm sm:p-9 print:hidden">
      <ol
        aria-label={t("steps")}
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
      <Heading
        as="h2"
        ref={heading}
        tabIndex={-1}
        variant="dialogResponsive"
        className="mb-5"
      >
        <span className="sr-only">
          {t("step", { step: step + 1, total: steps.length })}{" "}
        </span>
        {steps[step]}
      </Heading>
      <Form onSubmit={submit} noValidate>
        <Paragraph variant="detail" className="mb-4">
          {t("privacy")}
        </Paragraph>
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
          <Paragraph role="alert" variant="error" className="mt-4">
            {error}
          </Paragraph>
        )}
        <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-5">
          {step > 0 && (
            <Button
              variant="secondary"
              type="button"
              disabled={sending}
              onClick={() => move(step - 1)}
            >
              {t("back")}
            </Button>
          )}
          <Button type="submit" disabled={sending}>
            {sending
              ? t("working")
              : step === 2
                ? t("submit")
                : step === 1
                  ? t("review")
                  : t("next")}
          </Button>
        </div>
      </Form>
    </section>
  );
}
