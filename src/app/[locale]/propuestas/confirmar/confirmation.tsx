"use client";
import { Button } from "@/components/ui/Controls";

import { useTranslations } from "next-intl";
import { useActionState } from "react";

import { submitConfirmation } from "./actions";

const states = [
  "valid",
  "confirmed",
  "already_confirmed",
  "expired",
  "invalid",
] as const;

export function Confirmation({
  token,
  initial,
}: {
  token: string;
  initial: string;
}) {
  const [state, action, pending] = useActionState(submitConfirmation, initial);
  const t = useTranslations("proposalConfirmation");
  const status = states.find((value) => value === state) ?? "invalid";
  return (
    <section aria-live="polite">
      <h1 className="mb-4 text-3xl font-semibold text-navy">
        {t(`states.${status}.title`)}
      </h1>
      <p>{t(`states.${status}.body`)}</p>
      {state === "valid" && (
        <form action={action} className="mt-6">
          <input type="hidden" name="token" value={token} />
          <Button type="submit" disabled={pending}>
            {pending ? t("pending") : t("submit")}
          </Button>
        </form>
      )}
    </section>
  );
}
