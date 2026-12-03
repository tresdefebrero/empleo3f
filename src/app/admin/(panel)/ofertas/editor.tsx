"use client";
import {
  control,
  label,
  primary,
  secondary,
} from "@/components/municipal-styles";
import { check, checkLabel, form } from "@/app/admin/styles";
import { useState, useActionState, useRef } from "react";
import { writeJob } from "../../actions";
import { fieldTypes, type Job, type Publication } from "@/lib/job-model";
import { OfferDetails } from "./offer-details";
import { ApplicationPreview } from "./application-preview";
import { proposalLocations } from "@/lib/proposal-locations";

const typeLabels: Record<string, string> = {
  text: "Texto breve",
  textarea: "Texto extenso",
  email: "Correo",
  tel: "Teléfono",
  url: "Enlace",
  number: "Número",
  date: "Fecha",
  select: "Lista",
  radio: "Una opción",
  multiselect: "Varias opciones",
  checkbox: "Casilla de aceptación",
  file: "CV en PDF",
};
type DraftField = {
  label: string;
  type: string;
  required: boolean;
  choices: string;
};
const presets: DraftField[] = [
  {
    label: "Localidad de residencia",
    type: "select",
    choices: [...proposalLocations, "Otra localidad"].join("\n"),
    required: false,
  },
  { label: "Fecha de nacimiento", type: "date", choices: "", required: false },
  { label: "DNI", type: "text", choices: "", required: false },
  {
    label: "¿Cuenta con CUD?",
    type: "radio",
    choices: "Sí\nNo\nPrefiero no responder",
    required: false,
  },
  {
    label: "Experiencia relacionada con el puesto",
    type: "textarea",
    choices: "",
    required: false,
  },
];
export function Editor({
  job,
  revision,
  publication = "draft",
}: {
  job?: Job;
  revision?: number;
  publication?: Publication;
}) {
  const [step, setStep] = useState(1);
  const details = useRef<HTMLFieldSetElement>(null);
  const stepTitle = useRef<HTMLHeadingElement>(null);
  function move(next: number) {
    if (next === 2) {
      const inputs = details.current?.querySelectorAll<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >("input,select,textarea");
      if (inputs && [...inputs].some((input) => !input.reportValidity()))
        return;
    }
    setStep(next);
    requestAnimationFrame(() => stepTitle.current?.focus());
  }
  const [error, action, pending] = useActionState(writeJob, "");
  const [fields, setFields] = useState<DraftField[]>(
    (job?.fields || []).map((f) => ({
      ...f,
      choices: (f.options || []).join("\n"),
    })),
  );
  const change = (i: number, patch: Partial<DraftField>) =>
    setFields((fs) => fs.map((f, idx) => (idx === i ? { ...f, ...patch } : f)));
  const serialized = fields.map(({ choices, ...f }) =>
    ["select", "radio", "multiselect"].includes(f.type) ||
    (f.type === "checkbox" && choices.trim() !== "")
      ? {
          ...f,
          options: choices
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
        }
      : f,
  );
  return (
    <>
      <form
        action={action}
        className={form}
        onSubmit={(event) => {
          if (step === 1) {
            event.preventDefault();
            move(2);
          }
        }}
      >
        <ol
          aria-label="Pasos de la oferta"
          className="grid grid-cols-2 gap-2 text-sm"
        >
          {["Ficha del puesto", "Formulario de postulación"].map((name, i) => (
            <li
              key={name}
              aria-current={step === i + 1 ? "step" : undefined}
              className="border-b-2 border-line py-2 text-slate-600 aria-[current]:border-navy aria-[current]:font-bold aria-[current]:text-navy"
            >
              {i + 1}. {name}
            </li>
          ))}
        </ol>
        <h2
          tabIndex={-1}
          ref={stepTitle}
          className="text-2xl font-semibold text-navy"
        >
          {" "}
          {step === 1 ? "Ficha del puesto" : "Formulario de postulación"}
        </h2>
        <input type="hidden" name="id" value={job?.id || ""} />
        <input type="hidden" name="revision" value={revision || ""} />
        <input type="hidden" name="fields" value={JSON.stringify(serialized)} />
        <fieldset
          ref={details}
          hidden={step !== 1}
          className={step === 1 ? "grid min-w-0 gap-5" : "hidden"}
        >
          <OfferDetails job={job} />
          <button type="button" onClick={() => move(2)} className={primary}>
            Continuar al formulario
          </button>
        </fieldset>
        {step === 2 && (
          <>
            <fieldset className="min-w-0 rounded-[0.4rem] border border-[#bdcec7] p-4">
              <legend className={`${label} px-[0.4rem]`}>
                Preguntas adicionales
              </legend>
              <p>
                Las preguntas de nombre completo, correo, teléfono y CV que ya
                figuren acá se usan como datos de contacto, sin repetirlas.
              </p>
              <div
                className="my-3 flex flex-wrap gap-2"
                aria-label="Agregar preguntas frecuentes"
              >
                {presets.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    className="rounded-full border border-line px-3 py-2 text-sm text-navy hover:bg-mint disabled:opacity-50"
                    disabled={
                      fields.length >= 80 ||
                      fields.some(
                        (f) =>
                          f.label.toLowerCase() === preset.label.toLowerCase(),
                      )
                    }
                    onClick={() => setFields((fs) => [...fs, { ...preset }])}
                  >
                    + {preset.label}
                  </button>
                ))}
              </div>
              {fields.map((f, i) => (
                <div
                  className="mb-4 grid gap-[0.6rem] border-b border-[#c7d3cf] py-4"
                  key={i}
                >
                  <label className={label}>
                    Pregunta {i + 1}
                    <input
                      className={control}
                      value={f.label}
                      onChange={(e) => change(i, { label: e.target.value })}
                      maxLength={200}
                      required
                    />
                  </label>
                  <label className={label}>
                    Tipo
                    <select
                      className={control}
                      value={f.type}
                      onChange={(e) => change(i, { type: e.target.value })}
                    >
                      {fieldTypes.map((t) => (
                        <option key={t} value={t}>
                          {typeLabels[t]}
                        </option>
                      ))}
                    </select>
                  </label>
                  {["select", "radio", "multiselect", "checkbox"].includes(
                    f.type,
                  ) && (
                    <label className={label}>
                      Opciones, una por línea
                      <textarea
                        className={control}
                        value={f.choices}
                        onChange={(e) => change(i, { choices: e.target.value })}
                        required={f.type !== "checkbox"}
                      />
                    </label>
                  )}
                  <label className={checkLabel}>
                    <input
                      className={check}
                      type="checkbox"
                      checked={f.required}
                      onChange={(e) =>
                        change(i, { required: e.target.checked })
                      }
                    />
                    Obligatoria
                  </label>
                  <button
                    type="button"
                    className={secondary}
                    onClick={() =>
                      setFields((fs) => fs.filter((_, idx) => i !== idx))
                    }
                  >
                    Quitar pregunta {i + 1}
                  </button>
                </div>
              ))}
              <button
                type="button"
                className={secondary}
                disabled={fields.length >= 80}
                onClick={() =>
                  setFields((fs) => [
                    ...fs,
                    { label: "", type: "text", required: false, choices: "" },
                  ])
                }
              >
                Agregar pregunta
              </button>
            </fieldset>
            <h3 className="text-xl font-semibold text-navy">
              Vista previa para postulantes
            </h3>
            <ApplicationPreview fields={serialized} />
            {error && (
              <p className="text-[#8a2929]" role="alert">
                {error}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={pending}
                onClick={() => move(1)}
                className={secondary}
              >
                Volver a la ficha
              </button>
              <button
                type="submit"
                name="publication"
                value={publication}
                className={publication === "published" ? primary : secondary}
                disabled={pending}
              >
                {pending
                  ? "Guardando…"
                  : publication === "published"
                    ? "Guardar cambios"
                    : "Guardar borrador"}
              </button>
              {publication === "draft" && (
                <button
                  type="submit"
                  name="publication"
                  value="published"
                  className={primary}
                  disabled={pending}
                >
                  {job ? "Guardar y publicar" : "Publicar oferta"}
                </button>
              )}
            </div>
          </>
        )}
      </form>
    </>
  );
}
