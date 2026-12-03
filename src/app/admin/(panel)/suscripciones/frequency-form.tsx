"use client";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { Button, ChoiceInput } from "@/components/ui/Controls";

import { notifyAdmin } from "@/app/admin/AdminToast";
import type { AdminNotice } from "@/lib/admin-notices";
import { useActionState, useRef, useState } from "react";
import { Settings, X } from "@/assets/icons";
import { focus } from "@/components/municipal-styles";
import { saveFrequency } from "./actions";

type Props = { current: "daily" | "weekly" };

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
      <dialog
        ref={dialog}
        aria-labelledby="subscription-settings-title"
        onClose={() => setOpen(false)}
        className="fixed inset-0 m-auto max-h-[90dvh] w-[min(32rem,calc(100%-2rem))] overflow-y-auto rounded-xl bg-white p-5 text-navy shadow-xl backdrop:bg-black/45 sm:p-6"
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <Heading as="h2"
            id="subscription-settings-title"
            className="text-xl font-semibold"
          >
            Configuración de suscripciones
          </Heading>
          <Button
            variant="custom"
            type="button"
            aria-label="Cerrar"
            className={
              focus +
              " grid size-10 shrink-0 place-items-center rounded-full hover:bg-mint"
            }
            onClick={() => dialog.current?.close()}
          >
            <X size={20} aria-hidden />
          </Button>
        </div>
        {open && <FrequencyForm current={current} />}
      </dialog>
    </>
  );
}

function FrequencyForm({ current }: Props) {
  const [, action, pending] = useActionState(
    async (previous: AdminNotice | null, form: FormData) => {
      const result = await saveFrequency(previous, form);
      notifyAdmin(result);
      return result;
    },
    null,
  );
  return (
    <form action={action} className="grid gap-2">
      <fieldset disabled={pending} aria-describedby="frecuencia-hora">
        <legend className="text-lg font-semibold">
          Frecuencia de las alertas
        </legend>
        <Paragraph id="frecuencia-hora" variant="detail" className="mt-1">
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
            <label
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
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Guardando…" : "Guardar frecuencia"}
        </Button>
      </div>
    </form>
  );
}
