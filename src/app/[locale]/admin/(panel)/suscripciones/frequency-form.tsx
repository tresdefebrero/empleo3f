"use client";
import type { NewsletterFrequencyFormProps as Props } from "@/types/subscriptions/newsletter";
import { Fieldset, Form, FormGrid } from "@/components/ui/FormLayout";
import { Legend, Label } from "@/components/ui/Label";
import { Dialog, DialogClose } from "@/components/ui/Dialog";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { Button, ChoiceInput } from "@/components/ui/Controls";

import { useToast } from "@/hooks/feedback/useToast";
import type { ToastNotice } from "@/types/ui/toast";
import { useActionState, useRef, useState } from "react";
import { Settings } from "@/assets/icons";
import { useTranslations } from "next-intl";
import { saveFrequency } from "@/actions/subscriptions/frequency";

export function FrequencySettings({ current }: Props) {
  const t = useTranslations("adminSubscriptionSettings");
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant="secondary"
        type="button"
        aria-haspopup="dialog"
        className="max-sm:gap-1.5 max-sm:px-3 max-sm:text-sm"
        onClick={() => {
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        <Settings size={17} aria-hidden /> {t("open")}
      </Button>
      <Dialog
        ref={dialog}
        aria-labelledby="subscription-settings-title"
        onClose={() => setOpen(false)}
        className="fixed inset-0 m-auto max-h-[90dvh] w-[min(32rem,calc(100%-2rem))] overflow-y-auto rounded-xl bg-white p-5 text-navy shadow-xl backdrop:bg-black/45 sm:p-6"
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <Heading as="h2" id="subscription-settings-title" variant="card">
            {t("title")}
          </Heading>
          <DialogClose
            label={t("close")}
            className="hover:bg-mint"
            onClick={() => dialog.current?.close()}
          />
        </div>
        {open && <FrequencyForm current={current} />}
      </Dialog>
    </>
  );
}

function FrequencyForm({ current }: Props) {
  const t = useTranslations("adminSubscriptionSettings");
  const notify = useToast();
  const [, action, pending] = useActionState(
    async (previous: ToastNotice | null, form: FormData) => {
      const result = await saveFrequency(previous, form);
      notify(result);
      return result;
    },
    null,
  );
  return (
    <Form action={action} className="grid gap-2">
      <Fieldset disabled={pending} aria-describedby="frecuencia-hora">
        <Legend className="text-lg font-semibold">
          {t("frequency")}
        </Legend>
        <Paragraph id="frecuencia-hora" variant="small" tone="secondary" className="mt-1">
          {t("timing")}
        </Paragraph>
        <FormGrid className="mt-3">
          {(["daily", "weekly"] as const).map((value) => (
            <Label key={value} variant="option">
              <ChoiceInput
                name="frequency"
                value={value}
                type="radio"
                defaultChecked={current === value}
                required
              />
              <span>
                <strong className="block text-sm">{t(`options.${value}.label`)}</strong>
                <span className="block text-xs">{t(`options.${value}.time`)}</span>
              </span>
            </Label>
          ))}
        </FormGrid>
      </Fieldset>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {t(pending ? "saving" : "save")}
        </Button>
      </div>
    </Form>
  );
}
