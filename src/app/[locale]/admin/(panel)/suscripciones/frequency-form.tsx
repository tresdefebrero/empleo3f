"use client";
import type { NewsletterFrequencyFormProps as Props } from "@/types/subscriptions/newsletter";
import { Fieldset, Form } from "@/components/ui/FormLayout";
import { Legend, Label } from "@/components/ui/Label";
import { Dialog, DialogClose } from "@/components/ui/Dialog";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { Button, ChoiceInput } from "@/components/ui/Controls";

import { useToast } from "@/hooks/feedback/useToast";
import type { ToastNotice } from "@/types/ui/toast";
import { useActionState, useRef, useState } from "react";
import { Settings } from "@/assets/icons";
import { saveFrequency } from "@/actions/subscriptions/frequency";

export function FrequencySettings({ current }: Props) {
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
        <Settings size={17} aria-hidden /> Configuración
      </Button>
      <Dialog
        ref={dialog}
        aria-labelledby="subscription-settings-title"
        onClose={() => setOpen(false)}
        className="fixed inset-0 m-auto max-h-[90dvh] w-[min(32rem,calc(100%-2rem))] overflow-y-auto rounded-xl bg-white p-5 text-navy shadow-xl backdrop:bg-black/45 sm:p-6"
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <Heading as="h2" id="subscription-settings-title" variant="card">
            Configuración de suscripciones
          </Heading>
          <DialogClose
            label="Cerrar"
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
          Frecuencia de las alertas
        </Legend>
        <Paragraph id="frecuencia-hora" variant="small" tone="secondary" className="mt-1">
          Esta frecuencia se aplica a todas las suscripciones verificadas. Los
          horarios corresponden a Argentina.
        </Paragraph>
        <div className="mt-3 flex flex-wrap gap-3">
          {(
            [
              {
                value: "daily",
                label: "Diaria",
                time: "Todos los días a las 09:00",
              },
              {
                value: "weekly",
                label: "Semanal",
                time: "Los lunes a las 09:00",
              },
            ] as const
          ).map(({ value, label, time }) => (
            <Label
              key={value}
              className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-line px-3 py-2 has-checked:border-navy has-checked:bg-mint"
            >
              <ChoiceInput
                name="frequency"
                value={value}
                type="radio"
                defaultChecked={current === value}
                required
              />
              <span>
                <strong className="block text-sm">{label}</strong>
                <span className="block text-xs">{time}</span>
              </span>
            </Label>
          ))}
        </div>
      </Fieldset>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Guardando…" : "Guardar frecuencia"}
        </Button>
      </div>
    </Form>
  );
}
