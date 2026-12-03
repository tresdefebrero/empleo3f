"use client";

import { useActionState } from "react";
import { primary } from "@/components/municipal-styles";
import { saveFrequency } from "./actions";

export function FrequencyForm({ current }: { current: "daily" | "weekly" }) {
  const [message, action, pending] = useActionState(saveFrequency, "");
  return (
    <form
      action={action}
      className="my-5 rounded-lg border border-line bg-white p-4 sm:p-5"
    >
      <fieldset disabled={pending} aria-describedby="frecuencia-hora">
        <legend className="text-lg font-semibold">
          Frecuencia de las alertas
        </legend>
        <p id="frecuencia-hora" className="mt-1 text-sm text-slate-700">
          Esta frecuencia se aplica a todas las suscripciones verificadas. Los
          horarios corresponden a Argentina.
        </p>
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
              <input
                name="frequency"
                value={value}
                type="radio"
                defaultChecked={current === value}
                required
                className="size-4 accent-navy"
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
        <button type="submit" disabled={pending} className={primary}>
          {pending ? "Guardando…" : "Guardar frecuencia"}
        </button>
        <p role="status" className="text-sm">
          {message}
        </p>
      </div>
    </form>
  );
}
