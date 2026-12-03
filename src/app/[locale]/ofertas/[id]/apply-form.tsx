"use client";
import { useRef, useState, type FormEvent } from "react";
import { fieldBindings, MAX_CV, type Job } from "@/lib/job-model";
const labelStyle =
  "grid gap-2 text-xs font-semibold tracking-wide text-slate-700 uppercase";
const control =
  "min-h-11 w-full min-w-0 rounded-none border-0 border-b border-slate-500 bg-slate-100 px-3 py-2 text-base font-normal tracking-normal text-slate-900 normal-case";
export function ApplyForm({
  job,
  revision,
  sourceUrl,
}: {
  job: Job;
  revision: number;
  sourceUrl: string | null;
}) {
  const [state, setState] = useState<"idle" | "sending" | "success">("idle");
  const [error, setError] = useState("");
  const busy = useRef(false);
  const bindings = fieldBindings(job.fields);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy.current) return;
    const form = new FormData(e.currentTarget);
    const cv = form.get("cv");
    if (!(cv instanceof File) || cv.size > MAX_CV) {
      setError("Adjuntá un PDF de hasta 4 MB.");
      return;
    }
    busy.current = true;
    setError("");
    setState("sending");
    try {
      const reply = await fetch(
        "/api/ofertas/" + encodeURIComponent(job.id) + "/postular",
        { method: "POST", body: form },
      );
      const body = await reply.json();
      if (!reply.ok)
        throw new Error(body.error || "No se pudo enviar la postulación.");
      setState("success");
    } catch (e) {
      setError(
        e instanceof TypeError
          ? "No pudimos conectarnos. Tus datos siguen en el formulario. Intentá nuevamente."
          : e instanceof Error
            ? e.message
            : "No se pudo enviar la postulación.",
      );
      setState("idle");
    } finally {
      busy.current = false;
    }
  }
  if (state === "success")
    return (
      <section
        className="rounded-lg border border-teal-200 bg-teal-50 p-6 [&_a]:underline [&_h2]:text-2xl [&_h2]:font-semibold"
        role="status"
      >
        <h2>Postulación de prueba recibida</h2>
        <p>
          Tu CV y tus respuestas quedaron guardados en esta demo para{" "}
          {job.title}.
        </p>
        <a href="/">Volver al portal</a>
      </section>
    );
  return (
    <section
      id="postular"
      className="scroll-mt-4 rounded-lg border border-[#bad7ca] bg-white p-5 shadow-sm sm:p-9"
    >
      <h2 className="mb-6 text-2xl font-medium tracking-tight">Postularme</h2>
      <form
        className="grid min-w-0 gap-5 [&_small]:text-xs [&_small]:font-normal [&_small]:normal-case [&_small]:tracking-normal [&_[role=alert]]:text-red-800"
        onSubmit={submit}
      >
        <p className="border-l-4 border-teal-300 bg-slate-50 px-4 py-3 text-sm [&_a]:underline">
          <strong>Demostración: usá datos de prueba.</strong>
          {sourceUrl && (
            <>
              {" "}
              Para postularte ante la Oficina,{" "}
              <a href={sourceUrl} target="_blank" rel="noopener noreferrer">
                abrí la fuente oficial
              </a>
              .
            </>
          )}
        </p>
        <input type="hidden" name="revision" value={revision} />
        {!bindings.includes("name") && (
          <label className={labelStyle}>
            Nombre y apellido *
            <input
              className={control}
              name="name"
              autoComplete="name"
              maxLength={160}
              required
            />
          </label>
        )}
        {!bindings.includes("email") && (
          <label className={labelStyle}>
            Correo electrónico *
            <input
              className={control}
              type="email"
              name="email"
              autoComplete="email"
              maxLength={254}
              required
            />
          </label>
        )}
        {!bindings.includes("phone") && (
          <label className={labelStyle}>
            Teléfono (opcional)
            <input
              className={control}
              type="tel"
              name="phone"
              autoComplete="tel"
              maxLength={80}
            />
          </label>
        )}
        {job.fields.map((field, i) => {
          const name = bindings[i],
            label = field.label + (field.required ? " *" : " (opcional)");
          if (field.type === "file")
            return (
              <label key={i} className={labelStyle}>
                {field.label} *
                <input
                  className={control}
                  type="file"
                  required
                  name="cv"
                  accept=".pdf,application/pdf"
                />
                <small>Hasta 4 MB.</small>
              </label>
            );
          if (field.type === "checkbox" && !field.options?.length)
            return (
              <label
                key={i}
                className="flex min-h-10 items-center gap-2 text-sm font-normal normal-case tracking-normal"
              >
                <input
                  className="size-4 shrink-0 accent-navy"
                  name={name}
                  type="checkbox"
                  value="Sí"
                  required={field.required}
                />
                {label}
              </label>
            );
          if (
            field.type === "radio" ||
            field.type === "multiselect" ||
            (field.type === "checkbox" && field.options?.length)
          )
            return (
              <fieldset
                key={i}
                className="min-w-0 rounded border border-slate-300 p-4"
              >
                <legend className="px-2 text-xs font-semibold uppercase">
                  {label}
                </legend>
                {field.options?.map((o) => (
                  <label
                    key={o}
                    className="flex min-h-10 items-center gap-2 text-sm font-normal normal-case tracking-normal"
                  >
                    <input
                      className="size-4 shrink-0 accent-navy"
                      name={name}
                      type={field.type === "radio" ? "radio" : "checkbox"}
                      value={o}
                      required={field.required && field.type === "radio"}
                    />
                    {o}
                  </label>
                ))}
              </fieldset>
            );
          return (
            <label key={i} className={labelStyle}>
              {label}
              {field.type === "textarea" ? (
                <textarea
                  className={control}
                  required={field.required}
                  name={name}
                  maxLength={4000}
                  rows={4}
                />
              ) : field.type === "select" ? (
                <select
                  className={control}
                  name={name}
                  required={field.required}
                  defaultValue=""
                >
                  <option value="">Elegí una opción</option>
                  {field.options?.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              ) : (
                <input
                  className={control}
                  name={name}
                  type={
                    name === "email"
                      ? "email"
                      : name === "phone"
                        ? "tel"
                        : field.type
                  }
                  maxLength={
                    name === "name"
                      ? 160
                      : name === "email"
                        ? 254
                        : name === "phone"
                          ? 80
                          : 4000
                  }
                  required={field.required}
                  step={field.type === "number" ? "any" : undefined}
                />
              )}
            </label>
          );
        })}
        {!bindings.includes("cv") && (
          <label className={labelStyle}>
            CV en PDF *
            <input
              className={control}
              type="file"
              name="cv"
              required
              accept=".pdf,application/pdf"
            />
            <small>
              Hasta 4 MB. Solo el equipo de administración tiene acceso al
              archivo.
            </small>
          </label>
        )}

        {error && <p role="alert">{error}</p>}
        <button
          className="min-h-11 w-fit rounded-full bg-navy px-6 py-3 text-sm font-semibold text-white disabled:opacity-60"
          disabled={state === "sending"}
          type="submit"
        >
          {state === "sending" ? "Enviando…" : "Enviar postulación"}
        </button>
      </form>
    </section>
  );
}
