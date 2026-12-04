"use client";

import { Button } from "@/components/ui/Controls";
import { Fieldset, Form, HiddenInput } from "@/components/ui/FormLayout";
import { FormSteps } from "@/components/ui/FormSteps";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { offerEditorSteps } from "@/constants/admin/offer-editor";
import { useErrorNotice } from "@/hooks/feedback/useErrorNotice";
import { useOfferQuestions } from "@/hooks/offers/useOfferQuestions";
import type { OfferEditorProps } from "@/types/offers/editor";
import { useTranslations } from "next-intl";
import { useActionState, useRef, useState } from "react";
import { writeJob } from "../../actions";
import { OfferQuestions } from "./_components/OfferQuestions";
import { ApplicationPreview } from "./application-preview";
import { OfferDetails } from "./offer-details";

export function Editor({ job, revision, publication = "draft" }: OfferEditorProps) {
  const t = useTranslations("adminOfferEditor");
  const [step, setStep] = useState(0);
  const stepTitle = useRef<HTMLHeadingElement>(null);
  const [error, action, pending] = useActionState(useErrorNotice(writeJob), "");
  const { fields, ...questions } = useOfferQuestions(job?.fields);
  const steps = offerEditorSteps.map((key) => t(`steps.${key}`));
  const editingDetails = step === 0;
  const published = publication === "published";

  function move(next: number) {
    setStep(next);
    requestAnimationFrame(() => stepTitle.current?.focus());
  }

  return (
    <Form
      variant="grid"
      action={action}
      onSubmit={(event) => {
        if (!editingDetails) return;
        event.preventDefault();
        move(1);
      }}
    >
      <FormSteps label={t("stepsLabel")} steps={steps} current={step} variant="underlined" />
      <Heading as="h2" tabIndex={-1} ref={stepTitle} variant="subsection" tone="brand">
        {steps[step]}
      </Heading>
      <HiddenInput name="id" value={job?.id ?? ""} />
      <HiddenInput name="revision" value={revision ?? ""} />
      <HiddenInput name="fields" value={JSON.stringify(fields)} />
      <Fieldset hidden={!editingDetails} className={editingDetails ? "grid min-w-0 gap-5" : "hidden"}>
        <OfferDetails job={job} />
        {editingDetails && <Button type="submit">{t("continue")}</Button>}
      </Fieldset>
      {!editingDetails && (
        <>
          <OfferQuestions {...questions} />
          <Heading as="h3" variant="card" tone="brand">{t("preview.title")}</Heading>
          <ApplicationPreview fields={fields} />
          {error && <Paragraph tone="danger" role="alert">{error}</Paragraph>}
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" type="button" disabled={pending} onClick={() => move(0)}>
              {t("back")}
            </Button>
            <Button
              type="submit"
              name="publication"
              value={publication}
              variant={published ? "primary" : "secondary"}
              disabled={pending}
            >
              {pending ? t("saving") : t(published ? "saveChanges" : "saveDraft")}
            </Button>
            {publication === "draft" && (
              <Button type="submit" name="publication" value="published" disabled={pending}>
                {t(job ? "saveAndPublish" : "publish")}
              </Button>
            )}
          </div>
        </>
      )}
    </Form>
  );
}
