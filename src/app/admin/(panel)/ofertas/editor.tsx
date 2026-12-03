"use client";
import {
  control,
  label,
  primary,
  secondary,
} from "@/components/municipal-styles";
import { check, checkLabel, form } from "@/app/admin/styles";
import { useState, useActionState } from "react";
import { writeJob, removeJob } from "../../actions";
import { fieldTypes, type Job } from "@/lib/job-model";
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
export function Editor({
  job,
  revision,
  sourceUrl,
}: {
  job?: Job;
  revision?: number;
  sourceUrl?: string | null;
}) {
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
      <form action={action} className={form}>
        <input type="hidden" name="id" value={job?.id || ""} />
        <input type="hidden" name="revision" value={revision || ""} />
        <input type="hidden" name="fields" value={JSON.stringify(serialized)} />
        <label className={label}>
          Título del puesto
          <input
            className={control}
            name="title"
            defaultValue={job?.title}
            maxLength={180}
            required
          />
        </label>
        <label className={label}>
          Descripción
          <textarea
            className={control}
            name="description"
            rows={6}
            defaultValue={job?.description}
            maxLength={20000}
            required
          />
        </label>
        <label className={label}>
          Ubicación
          <input
            className={control}
            name="location"
            defaultValue={job?.location}
            maxLength={200}
            required
          />
        </label>
        <label className={label}>
          Organización o fuente
          <input
            className={control}
            name="source"
            defaultValue={job?.source}
            maxLength={300}
            required
          />
        </label>
        <label className={label}>
          Enlace oficial
          <input
            className={control}
            type="url"
            name="sourceUrl"
            defaultValue={sourceUrl || ""}
            maxLength={1500}
          />
        </label>
        <label className={label}>
          Estado
          <select
            className={control}
            name="status"
            defaultValue={job?.status || "unverified"}
          >
            <option value="unverified">Sin verificar</option>
            <option value="open">Abierta a postulaciones</option>
            <option value="closed">Cerrada</option>
          </select>
        </label>
        <fieldset className="min-w-0 rounded-[0.4rem] border border-[#bdcec7] p-4">
          <legend className={`${label} px-[0.4rem]`}>
            Preguntas adicionales
          </legend>
          <p>
            Las preguntas de nombre completo, correo, teléfono y CV que ya
            figuren acá se usan como datos de contacto, sin repetirlas.
          </p>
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
                  onChange={(e) => change(i, { required: e.target.checked })}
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
        {error && (
          <p className="text-[#8a2929]" role="alert">
            {error}
          </p>
        )}
        <button className={primary} disabled={pending}>
          {pending ? "Guardando…" : "Guardar oferta"}
        </button>
      </form>
      {job && (
        <details className="mt-8">
          <summary>Eliminar esta oferta</summary>
          <form action={removeJob} className={form}>
            <input type="hidden" name="id" value={job.id} />
            <input type="hidden" name="revision" value={revision} />
            <label className={checkLabel}>
              <input
                className={check}
                required
                type="checkbox"
                name="confirmar"
                value="si"
              />
              Confirmo que quiero eliminar la oferta. Las postulaciones
              recibidas se conservarán.
            </label>
            <button className={primary}>Eliminar oferta</button>
          </form>
        </details>
      )}
    </>
  );
}
