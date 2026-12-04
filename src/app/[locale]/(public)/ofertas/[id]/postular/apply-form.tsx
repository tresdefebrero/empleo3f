"use client";
import { FormErrorMessage } from "@/components/ui/FormErrorMessage";
import type { ApplyFormProps } from "@/types/applications/form";
import { offersHref } from "@/constants/home-sections";
import { Form, FormGrid, FormGridItem, HiddenInput } from "@/components/ui/FormLayout";
import { Card } from "@/components/ui/Card";
import { applicationSteps } from "@/constants/application";
import { FormSteps } from "@/components/ui/FormSteps";

import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Controls";

import { useApplicationForm } from "@/hooks/applications/useApplicationForm";

import { ApplicationQuestion } from "./ApplicationQuestion";

export function ApplyForm({ job, revision }: ApplyFormProps) {
  const t = useTranslations("application");
  const steps = applicationSteps.map((key) => t(`stepLabels.${key}`));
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
      <FormSteps label={t("steps")} steps={steps} current={step} />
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
          <div key={i} data-step={i} hidden={step !== i}>
            <FormGrid>
              {group.map((field) => (
                <FormGridItem
                  key={field.name}
                  full={field.name === "name" || ["textarea", "file", "radio", "checkbox", "multiselect"].includes(field.type)}
                >
                  <ApplicationQuestion field={field} jobTitle={job.title} />
                </FormGridItem>
              ))}
            </FormGrid>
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
        <FormErrorMessage message={error} className="mt-4" />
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
