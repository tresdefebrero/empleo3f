"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { SelectInput } from "@/components/ui/ApplicationInputs";

type ProposalType = "empleo" | "habilidad";
type TextFieldProps = {
  name: string;
  label: string;
  hint?: string;
  optional?: boolean;
  multiline?: boolean;
  maxLength?: number;
  type?: "text" | "email";
  autoComplete?: string;
};
const control =
  "mt-1.5 w-full rounded-lg border border-slate-400 bg-white px-3 py-2.5 text-base text-ink";
function TextField({
  name,
  label,
  hint,
  optional,
  multiline,
  maxLength = 160,
  type = "text",
  autoComplete,
}: TextFieldProps) {
  const input = {
    id: name,
    name,
    required: !optional,
    maxLength,
    autoComplete,
    "aria-describedby": hint ? name + "-hint" : undefined,
  };
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-semibold text-navy">
        {label}
        {optional && <span className="font-normal"> (opcional)</span>}
      </label>
      {hint && (
        <p id={name + "-hint"} className="mt-1 text-sm text-slate-600">
          {hint}
        </p>
      )}
      {multiline ? (
        <textarea {...input} rows={4} className={control + " min-h-24"} />
      ) : (
        <input {...input} type={type} className={control} />
      )}
    </div>
  );
}

export function ProposalForm({ type }: { type: ProposalType }) {
  const isJob = type === "empleo";
  const [sending, setSending] = useState(false);
  const lock = useRef(false);
  const [receipt, setReceipt] = useState("");
  const [error, setError] = useState("");
  const request = useRef({ fingerprint: "", id: "" });
  const success = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (receipt) success.current?.focus();
  }, [receipt]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current) return;
    const form = event.currentTarget;
    const data = Object.fromEntries(
      Array.from(new FormData(form), ([name, value]) => [
        name,
        String(value).trim(),
      ]),
    );
    for (const item of form.elements) {
      if (
        (item instanceof HTMLInputElement ||
          item instanceof HTMLTextAreaElement) &&
        item.required &&
        !item.value.trim()
      ) {
        item.setCustomValidity("Completá este campo.");
        item.reportValidity();
        item.setCustomValidity("");
        return;
      }
    }
    const fingerprint = JSON.stringify(data);
    if (request.current.fingerprint !== fingerprint)
      request.current = { fingerprint, id: crypto.randomUUID() };
    lock.current = true;
    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/propuestas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, type, requestId: request.current.id }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        setError(
          typeof result?.error === "string"
            ? result.error
            : "No pudimos recibir la propuesta. Tus datos siguen en el formulario para que puedas volver a enviarla.",
        );
        return;
      }
      const result = await response.json();
      if (!result.id) throw new Error("missing receipt");
      setReceipt(String(result.id));
    } catch {
      setError(
        "No pudimos confirmar la recepción. Tus datos siguen en el formulario. Volvé a intentarlo.",
      );
    } finally {
      lock.current = false;
      setSending(false);
    }
  }
  const frame =
    "rounded-lg border border-line bg-white p-5 sm:p-7 lg:col-start-1 lg:row-start-1";
  if (receipt)
    return (
      <section className={frame}>
        <CheckCircle2 aria-hidden size={32} className="mb-3 text-navy" />
        <h2
          tabIndex={-1}
          ref={success}
          className="text-2xl font-semibold text-navy"
        >
          Recibimos tu propuesta
        </h2>
        <p className="mt-3">
          Quedó pendiente de revisión. Si el equipo necesita más información, te
          escribirá al correo que indicaste.
        </p>
        <p className="mt-3 text-sm break-all">
          Referencia de tu propuesta: <strong>{receipt}</strong>
        </p>
        <Link
          href="/"
          className="mt-5 inline-block font-semibold text-navy underline"
        >
          Volver al inicio
        </Link>
      </section>
    );
  return (
    <form onSubmit={submit} aria-busy={sending} className={frame}>
      <p className="mb-4 text-sm text-slate-700">
        Tu propuesta y tus datos de contacto quedan en el portal de Vaca
        Inteligente para revisión por su equipo administrador.
      </p>
      <fieldset disabled={sending} className="space-y-4">
        <legend className="text-xl font-semibold text-navy">
          {isJob ? "Datos de la búsqueda" : "Datos de la propuesta"}
        </legend>
        <TextField
          name="title"
          label={
            isJob
              ? "Puesto que querés cubrir"
              : "Nombre del oficio, servicio o taller"
          }
        />
        {isJob && (
          <TextField
            name="organization"
            label="Empresa u organización"
            autoComplete="organization"
          />
        )}
        <TextField
          name="description"
          label={isJob ? "Tareas del puesto" : "¿Qué ofrecés?"}
          hint={
            isJob
              ? "Describí las tareas, los horarios y las condiciones que ya conocés."
              : "Describí el servicio o qué podrán aprender quienes participen del taller."
          }
          multiline
          maxLength={5000}
        />
        {isJob ? (
          <TextField
            name="location"
            label="Lugar de trabajo"
            hint="Indicá la localidad o, para un puesto remoto, desde dónde se puede trabajar."
          />
        ) : (
          <TextField
            name="audience"
            label="¿A quién está dirigido?"
            maxLength={1000}
          />
        )}
        <SelectInput
          id="modality"
          name="modality"
          label={isJob ? "Modalidad de trabajo" : "Modalidad (opcional)"}
          required={isJob}
          options={["Presencial", "Remota", "Híbrida"]}
        />
        {isJob ? (
          <TextField
            name="requirements"
            label="Requisitos del puesto"
            multiline
            optional
            maxLength={5000}
          />
        ) : (
          <TextField
            name="availability"
            label="¿Cuándo estás disponible?"
            hint="Indicá días, horarios o frecuencia aproximada."
            maxLength={1000}
          />
        )}
      </fieldset>
      <fieldset
        disabled={sending}
        className="mt-7 space-y-4 border-t border-line pt-3"
      >
        <legend className="pr-3 text-xl font-semibold text-navy">
          Datos de contacto
        </legend>
        <TextField
          name="contactName"
          label="Nombre y apellido"
          autoComplete="name"
        />
        <TextField
          name="contactEmail"
          label="Correo electrónico"
          type="email"
          autoComplete="email"
          maxLength={254}
        />
      </fieldset>

      {error && (
        <p
          role="alert"
          className="mt-3 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={sending}
        className="mt-4 min-h-12 w-full rounded-lg bg-navy px-5 py-3 font-semibold text-white hover:bg-blue disabled:opacity-60 sm:w-auto"
      >
        {sending ? "Enviando…" : "Enviar para revisión"}
      </button>
    </form>
  );
}
