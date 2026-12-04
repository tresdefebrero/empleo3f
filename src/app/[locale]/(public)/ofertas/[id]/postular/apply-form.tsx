"use client";
import type { ApplyFormProps, ApplyQuestionProps } from "@/types/applications/form";
import { offersHref } from "@/constants/home-sections";
import { Label, Legend } from "@/components/ui/Label";
import { Fieldset, Form, HiddenInput } from "@/components/ui/FormLayout";
import { Card } from "@/components/ui/Card";
import { applicationSteps as steps } from "@/constants/application";

import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { useTranslations } from "next-intl";
import { Button, ChoiceInput, Input, Textarea } from "@/components/ui/Controls";

import { ExternalLink } from "@/assets/icons";
import { CalendarInput } from "@/components/ui/CalendarInput";
import { SelectInput } from "@/components/ui/SelectInput";
import { birthDateLimit } from "@/services/applications/field-validation";
import { useApplicationForm } from "@/hooks/applications/useApplicationForm";

function Question({ field, jobTitle }: ApplyQuestionProps) {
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
        max={birthDateLimit(field.label)}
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
      <Fieldset
        className="min-w-0 rounded border border-line px-4 py-2"
        data-required-group={required ? name : undefined}
      >
        <Legend className="px-2 text-xs font-semibold tracking-wide uppercase">
          {text}
        </Legend>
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
      </Fieldset>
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
        <Paragraph id={"ayuda-archivo-" + name} variant="caption" tone="muted">
          {t("pdfHint")}
        </Paragraph>
        {name === "cv" && (
          <Paragraph variant="small" tone="secondary">
            {t("cvQuestion")}{" "}
            <Link
              className="font-semibold text-navy underline underline-offset-2"
              href={"/ayuda/cv?puesto=" + encodeURIComponent(jobTitle)}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("cvGuideLink")}{" "}
              <ExternalLink
                size={14}
                aria-hidden
                className="inline align-baseline"
              />
              <span className="sr-only"> {t("opensInNewTab")}</span>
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

export function ApplyForm({ job, revision }: ApplyFormProps) {
  const t = useTranslations("application");
  const { done, error, groups, heading, move, rows, sending, step, submit } =
    useApplicationForm(job);
  if (done)
    return (
      <Card
        variant="plain"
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
      </Card>
    );
  return (
    <Card variant="plain" className="max-w-3xl rounded-lg border border-[#bad7ca] bg-white p-5 shadow-sm sm:p-9 print:hidden">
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
        variant="card"
        className="mb-5"
      >
        <span className="sr-only">
          {t("step", { step: step + 1, total: steps.length })}{" "}
        </span>
        {steps[step]}
      </Heading>
      <Form onSubmit={submit} noValidate>
        <Paragraph variant="small" tone="secondary" className="mb-4">
          {t("privacy")}
        </Paragraph>
        <HiddenInput name="revision" value={revision} />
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
          <Paragraph role="alert" variant="small" tone="danger" className="mt-4">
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
    </Card>
  );
}
