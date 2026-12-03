import { useState } from "react";
import { timeSlots, workSchedules } from "@/lib/proposal-availability";

const choice =
  "flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm has-checked:border-navy has-checked:bg-mint focus-within:outline-2 focus-within:outline-navy";

export function SkillAvailability() {
  const [hasChoice, setHasChoice] = useState(false);
  return (
    <fieldset
      className="space-y-4"
      onChange={(event) => {
        setHasChoice(
          Boolean(
            event.currentTarget.querySelector('input:checked:not([value=""])'),
          ),
        );
      }}
    >
      <legend className="text-sm font-semibold text-navy">
        ¿Cuándo estás disponible?
      </legend>
      <p className="text-sm text-slate-600">
        Elegí una jornada, marcá las franjas que te sirven o escribí tu
        disponibilidad.
      </p>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-navy">
          Jornada
        </legend>
        <div className="flex flex-wrap gap-2">
          {[...workSchedules, "Sin definir"].map((item) => (
            <label key={item} className={choice}>
              <input
                type="radio"
                name="workSchedule"
                value={item === "Sin definir" ? "" : item}
                className="accent-navy"
              />
              {item}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-navy">
          Franjas horarias
        </legend>
        <div className="flex flex-wrap gap-2">
          {timeSlots.map((slot) => (
            <label key={slot} className={choice}>
              <input
                type="checkbox"
                name="timeSlots"
                value={slot}
                className="accent-navy"
              />
              {slot}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block text-sm font-semibold text-navy">
        Días, horarios o frecuencia
        <input
          name="availability"
          maxLength={1000}
          required={!hasChoice}
          placeholder="Por ejemplo, martes y jueves de 9 a 13"
          className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-400 bg-white px-3 text-base font-normal text-ink"
        />
      </label>
    </fieldset>
  );
}
