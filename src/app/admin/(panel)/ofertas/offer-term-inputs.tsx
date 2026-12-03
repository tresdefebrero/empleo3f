"use client";
import { Paragraph } from "@/components/ui/Typography";
import { Button, ChoiceInput, Textarea } from "@/components/ui/Controls";

import { SelectInput } from "@/components/ui/ApplicationInputs";
import { useState } from "react";
import { label } from "@/components/municipal-styles";
import {
  hasOfferTerm,
  sameOfferTerm,
  toggleOfferTerm,
} from "@/lib/offer-details";

type TermProps = {
  name: string;
  title: string;
  options: readonly string[];
  value: string;
  onChange: (next: string) => void;
};
const pill =
  "flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-medium text-navy has-checked:border-navy has-checked:bg-mint";

export function SingleTerm({
  name,
  title,
  options,
  value,
  onChange,
}: TermProps) {
  const lines = value.split(/\r?\n/);
  const first = options.find((option) => sameOfferTerm(lines[0], option));
  const [other, setOther] = useState(Boolean(value && !first));
  const selected = first ?? (other || value ? "other" : "");
  const detail = first ? lines.slice(1).join("\n") : value;
  function choose(next: string) {
    setOther(next === "other");
    if (!next) onChange("");
    else if (next === "other") onChange(detail);
    else onChange([next, detail].filter(Boolean).join("\n"));
  }
  return (
    <div className="grid gap-2">
      <input type="hidden" name={"offer_" + name} value={value} />
      <SelectInput
        label={title}
        value={selected}
        onChange={choose}
        options={[
          { value: "", label: "Sin especificar" },
          ...options,
          { value: "other", label: "Otra opción" },
        ]}
      />
      {selected && (
        <label className={label}>
          {selected === "other" ? "Especificar" : "Detalles adicionales"} ·{" "}
          {title.toLocaleLowerCase("es-AR")}
          <Textarea
            rows={2}
            maxLength={20000}
            value={detail}
            onChange={(e) =>
              onChange(
                [first ? lines[0] : "", e.target.value]
                  .filter(Boolean)
                  .join("\n"),
              )
            }
          />
        </label>
      )}
    </div>
  );
}

export function PresetTerms({
  name,
  title,
  options,
  value,
  onChange,
  dropdown = false,
}: TermProps & { dropdown?: boolean }) {
  const [custom, setCustom] = useState(false);
  const rows = value.split(/\r?\n/);
  const customText = rows
    .filter((line) => !options.some((option) => sameOfferTerm(line, option)))
    .join("\n");
  const selected = options.filter((option) => hasOfferTerm(value, option));
  const checks = (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <label className={pill} key={option}>
          <ChoiceInput
            checked={hasOfferTerm(value, option)}
            onChange={(e) =>
              onChange(toggleOfferTerm(value, option, e.target.checked))
            }
          />
          {option}
        </label>
      ))}
    </div>
  );
  return (
    <fieldset className="grid min-w-0 gap-2">
      <legend className="mb-2 text-sm font-semibold text-navy">{title}</legend>
      <input type="hidden" name={"offer_" + name} value={value} />
      {dropdown ? (
        <details className="rounded-lg border border-line bg-white px-3">
          <summary className="flex min-h-11 cursor-pointer items-center justify-between text-sm font-medium text-navy">
            <span>
              {selected.length
                ? selected.join(", ")
                : customText
                  ? "Turno personalizado"
                  : "Elegir turnos"}
            </span>
            <span aria-hidden>▾</span>
          </summary>
          <div className="pb-3">{checks}</div>
        </details>
      ) : (
        checks
      )}
      {custom || customText ? (
        <div className="grid gap-1">
          <label className={label} htmlFor={"offer-custom-" + name}>
            {dropdown ? "Otro turno u horario" : "Otros detalles"} ·{" "}
            {title.toLocaleLowerCase("es-AR")}
          </label>
          {name === "requirements" && (
            <Paragraph id="offer-requirements-hint" variant="muted">
              Escribí un requisito por línea.
            </Paragraph>
          )}
          <Textarea
            id={"offer-custom-" + name}
            aria-describedby={
              name === "requirements" ? "offer-requirements-hint" : undefined
            }
            rows={2}
            maxLength={20000}
            value={customText}
            onChange={(e) =>
              onChange(
                [
                  ...rows.filter((line) =>
                    options.some((option) => sameOfferTerm(line, option)),
                  ),
                  e.target.value,
                ]
                  .filter(Boolean)
                  .join("\n"),
              )
            }
          />
        </div>
      ) : (
        <Button
          variant="custom"
          type="button"
          className="w-fit py-1 text-sm font-semibold text-blue underline"
          onClick={() => setCustom(true)}
        >
          {dropdown ? "Agregar otro turno u horario" : "Agregar texto propio"}
        </Button>
      )}
    </fieldset>
  );
}
