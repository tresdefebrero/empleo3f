"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { quickRequirements } from "@/lib/proposal-requirements";
import { SkillAvailability } from "./skill-availability";
import { ScreeningQuestionEditor } from "./screening-question-editor";
import {
  JobProposalHelp,
  topicFromTarget,
  type HelpTopic,
} from "./job-proposal-help";
import { applicationFieldError } from "@/lib/application-validation";
import { proposalLocations, remoteLocation } from "@/lib/proposal-locations";
import { SelectInput } from "@/components/ui/ApplicationInputs";

const remoteLabel = remoteLocation + " (remoto)";
const locationOptions = [...proposalLocations, remoteLabel];

function JobLocationFields() {
  const [location, setLocation] = useState("");
  const [address, setAddress] = useState("");
  return (
    <div data-help="location" className="space-y-4">
      <SelectInput
        id="location"
        name="location"
        label="Localidad del puesto"
        placeholder="Buscá una localidad o elegí No aplica"
        options={locationOptions}
        required
        autocomplete
        value={location}
        onChange={(next) => {
          setLocation(next);
          if (next === remoteLabel) setAddress("");
        }}
      />
      {location && location !== remoteLabel && (
        <div>
          <label
            className="block text-sm font-semibold text-navy"
            htmlFor="address"
          >
            Dirección del lugar de trabajo{" "}
            <span className="font-normal">(opcional)</span>
          </label>
          <input
            id="address"
            name="address"
            type="text"
            autoComplete="street-address"
            maxLength={250}
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            className={control}
          />
        </div>
      )}
    </div>
  );
}

type ProposalType = "empleo" | "habilidad";
type TextFieldProps = {
  name: string;
  label: string;
  hint?: string;
  optional?: boolean;
  multiline?: boolean;
  maxLength?: number;
  type?: "text" | "email" | "tel";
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
    <div data-help={name.startsWith("contact") ? "contact" : name}>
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

function ChoiceGroup({
  name,
  legend,
  options,
}: {
  name: string;
  legend: string;
  options: readonly string[];
}) {
  return (
    <fieldset data-help={name}>
      <legend className="mb-2 text-sm font-semibold text-navy">
        {legend} <span className="font-normal">(opcional)</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option}
            className="flex cursor-pointer items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm has-checked:border-navy has-checked:bg-mint"
          >
            <input
              type="checkbox"
              name={name}
              value={option}
              className="size-4 shrink-0 accent-navy"
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
function Toggle({ name, label }: { name: string; label: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-1 text-sm">
      {label}
      <input
        type="checkbox"
        role="switch"
        name={name}
        className="relative h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-full bg-slate-500 before:absolute before:top-1 before:left-1 before:size-4 before:rounded-full before:bg-white checked:bg-navy checked:before:translate-x-5 motion-safe:transition-colors motion-safe:before:transition-transform"
      />
    </label>
  );
}

export function ProposalForm({ type }: { type: ProposalType }) {
  const isJob = type === "empleo";
  const [topic, setTopic] = useState<HelpTopic>("title");
  function pickHelp(target: EventTarget | null) {
    if (!isJob) return;
    const next = topicFromTarget(target);
    if (next) setTopic(next);
  }
  const [sending, setSending] = useState(false);
  const lock = useRef(false);
  const [receipt, setReceipt] = useState("");
  const [confirmationEmail, setConfirmationEmail] = useState("");
  const [alreadyConfirmed, setAlreadyConfirmed] = useState(false);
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
    const fields = new FormData(form);
    if (isJob && fields.get("location") === remoteLabel) {
      fields.set("location", remoteLocation);
      fields.delete("address");
    }
    if (!fields.get("workSchedule")) fields.delete("workSchedule");
    const data = {
      ...Object.fromEntries(
        Array.from(fields, ([name, value]) => [name, String(value).trim()]),
      ),
      ...(!isJob &&
        fields.has("timeSlots") && { timeSlots: fields.getAll("timeSlots") }),
      ...(isJob && {
        quickRequirements: fields.getAll("quickRequirements"),
        screeningQuestions: fields
          .getAll("screeningQuestions")
          .map((value) => String(value).trim()),
        cudOutreach: fields.has("cudOutreach"),
        offersAdjustments: fields.has("offersAdjustments"),
      }),
    };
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
    const phone = form.elements.namedItem("contactPhone");
    if (phone instanceof HTMLInputElement) {
      const message = applicationFieldError("tel", "Teléfono", phone.value);
      if (message) {
        phone.setCustomValidity(message);
        phone.reportValidity();
        phone.setCustomValidity("");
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
      setAlreadyConfirmed(result.status === "confirmed");
      setConfirmationEmail(String(fields.get("contactEmail") ?? "").trim());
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
          {alreadyConfirmed
            ? "Tu propuesta ya fue enviada a revisión"
            : "Confirmá tu correo para continuar"}
        </h2>
        {alreadyConfirmed ? (
          <p className="mt-3">
            Tu correo ya está confirmado. El equipo puede contactarte si
            necesita más información.
          </p>
        ) : (
          <p className="mt-3">
            Buscá el mensaje de confirmación en{" "}
            <strong className="break-all">{confirmationEmail}</strong> y abrí el
            enlace dentro de las próximas 24 horas. Cuando confirmes tu correo,
            la propuesta pasará a revisión.
          </p>
        )}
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
    <>
      <form
        onSubmit={submit}
        aria-busy={sending}
        onFocus={(event) => pickHelp(event.target)}
        onPointerOver={(event) => {
          if (event.pointerType !== "touch") pickHelp(event.target);
        }}
        className={frame}
      >
        <p className="mb-4 text-sm text-slate-700">
          Tu propuesta y tus datos de contacto quedan en el portal de Vaca
          Inteligente. Para avanzar, la propuesta necesita la aprobación del
          municipio. El equipo puede contactarte si necesita más información.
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
            <JobLocationFields />
          ) : (
            <TextField
              name="audience"
              label="¿A quién está dirigido?"
              maxLength={1000}
            />
          )}
          <div data-help="modality">
            <SelectInput
              id="modality"
              name="modality"
              label={isJob ? "Modalidad de trabajo" : "Modalidad (opcional)"}
              required={isJob}
              options={["Presencial", "Remota", "Híbrida"]}
            />
          </div>
          {isJob ? (
            <>
              <ChoiceGroup
                name="quickRequirements"
                legend="Requisitos rápidos"
                options={quickRequirements}
              />
              <TextField
                name="requirements"
                label="Otros requisitos o detalles"
                hint="Por ejemplo, los años de experiencia o la categoría de licencia."
                multiline
                optional
                maxLength={5000}
              />
              <ScreeningQuestionEditor />
              <fieldset
                data-help="inclusion"
                className="grid gap-2 rounded-lg bg-mint px-4 pb-4"
              >
                <legend className="px-1 text-sm font-semibold text-navy">
                  Inclusión y accesibilidad
                </legend>
                <Toggle
                  name="cudOutreach"
                  label="Quiero difundir esta vacante entre personas con Certificado Único de Discapacidad (CUD)"
                />
                <Toggle
                  name="offersAdjustments"
                  label="Podemos ofrecer ajustes en el proceso de selección"
                />
              </fieldset>
            </>
          ) : (
            <SkillAvailability />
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
          <TextField
            name="contactPhone"
            label="Teléfono de contacto"
            type="tel"
            autoComplete="tel"
            hint="Ingresá de 8 a 15 dígitos, con código de área. También podés incluir el código de país."
            maxLength={80}
          />
        </fieldset>

        <p className="mt-5 rounded-lg bg-mint p-3 text-sm leading-relaxed text-navy">
          Al enviar, recibirás un enlace por correo electrónico. Confirmá tu
          correo para que el equipo pueda revisar la propuesta.
        </p>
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
          {sending ? "Enviando…" : "Enviar propuesta"}
        </button>
      </form>
      {isJob && <JobProposalHelp topic={topic} />}
    </>
  );
}
