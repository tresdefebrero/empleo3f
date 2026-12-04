"use client";
import { Form, HiddenInput } from "@/components/ui/FormLayout";
import { confirmationStates } from "@/constants/proposals/presentation";

import { Heading, Paragraph } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Controls";

import { useTranslations } from "next-intl";
import { useActionState } from "react";

import { submitConfirmation } from "@/actions/proposals/confirmation";

export function Confirmation({
  token,
  initial,
}: {
  token: string;
  initial: string;
}) {
  const [state, action, pending] = useActionState(submitConfirmation, initial);
  const t = useTranslations("proposalConfirmation");
  const status =
    confirmationStates.find((value) => value === state) ?? "invalid";
  return (
    <section aria-live="polite">
      <Heading as="h1" variant="section" tone="brand" className="mb-4">
        {t(`states.${status}.title`)}
      </Heading>
      <Paragraph>{t(`states.${status}.body`)}</Paragraph>
      {state === "valid" && (
        <Form action={action} className="mt-6">
          <HiddenInput name="token" value={token} />
          <Button type="submit" disabled={pending}>
            {pending ? t("pending") : t("submit")}
          </Button>
        </Form>
      )}
    </section>
  );
}
