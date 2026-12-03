"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import {
  Download,
  Link as LinkIcon,
  Mail,
  RotateCcw,
  UserMinus,
} from "lucide-react";

export type Applicant = {
  id: string;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
  dismissed: boolean;
};
const quick =
  "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-md border border-line bg-white px-2.5 py-1 text-sm font-semibold text-navy hover:bg-mint disabled:opacity-60";
const dateFormat = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Argentina/Buenos_Aires",
});
function displayDate(raw: string) {
  const date = new Date(
    /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(raw)
      ? raw.replace(" ", "T") + "Z"
      : raw,
  );
  return Number.isNaN(date.valueOf()) ? raw : dateFormat.format(date);
}
function ApplicantEmail({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  const [to, setTo] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const request = useRef({ to: "", requestId: "" });
  const pending = useRef(false);
  const formId = useId();
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current || result) return;
    const recipient = to.trim();
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      if (request.current.to !== recipient)
        request.current = { to: recipient, requestId: crypto.randomUUID() };
      const res = await fetch(
        "/api/admin/postulaciones/" + encodeURIComponent(id) + "/email",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(request.current),
        },
      );
      const body = await res.json();
      if (!res.ok)
        throw Error(
          typeof body.error === "string"
            ? body.error
            : "No se pudo enviar el correo.",
        );
      setResult(
        body.status === "sent"
          ? "Correo enviado a " + recipient + "."
          : "Correo en cola para " + recipient + ".",
      );
    } catch (err) {
      setError(
        err instanceof TypeError
          ? "No pudimos confirmar el envío. Volvé a intentarlo."
          : err instanceof Error
            ? err.message
            : "No se pudo confirmar el envío.",
      );
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return (
    <div>
      <button
        className={quick}
        type="button"
        aria-controls={formId}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Mail size={15} aria-hidden />
        Enviar por correo
      </button>
      {open && (
        <form
          id={formId}
          onSubmit={send}
          className="mt-2 grid gap-2 rounded-lg border border-line bg-paper p-3"
        >
          <label className="text-sm font-semibold">
            Correo del destinatario
            <input
              className="mt-1 block min-h-10 w-full rounded border border-slate-400 bg-white px-2"
              type="email"
              autoComplete="off"
              value={to}
              required
              disabled={busy}
              maxLength={254}
              onChange={(e) => {
                setTo(e.target.value);
                setResult("");
                setError("");
              }}
            />
          </label>
          <p className="text-xs leading-relaxed text-slate-700">
            El correo incluirá la ficha de la postulación y el CV en PDF.
          </p>
          <button
            type="submit"
            disabled={busy || !!result}
            className="min-h-10 justify-self-start rounded bg-navy px-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            {busy ? "Enviando…" : "Enviar correo"}
          </button>
          {result && (
            <p role="status" className="text-sm text-navy">
              {result}
            </p>
          )}
          {error && (
            <p role="alert" className="text-sm text-red-800">
              {error}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
export function ApplicantCard({
  application,
  endpoint,
  shareRoute,
  highlight,
  onChanged,
}: {
  application: Applicant;
  endpoint: string;
  shareRoute: string;
  highlight: boolean;
  onChanged: (dismissed: boolean) => void;
}) {
  const { id, name, email, phone, createdAt, dismissed } = application;
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [share, setShare] = useState("");
  const [error, setError] = useState("");
  const pending = useRef(false);
  async function change() {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId: id, dismissed: !dismissed }),
      });
      const body = await res.json();
      if (!res.ok)
        throw Error(
          body.error ||
            "No se pudo actualizar la postulación. Volvé a intentarlo.",
        );
      onChanged(body.dismissed);
      setFeedback(
        body.dismissed ? "Postulación descartada." : "Postulación restaurada.",
      );
    } catch (error) {
      setError(
        error instanceof Error && !(error instanceof TypeError)
          ? error.message
          : "No se pudo actualizar la postulación. Volvé a intentarlo.",
      );
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  async function copyLink() {
    const href = new URL(shareRoute, window.location.origin).href;
    setFeedback("");
    setError("");
    try {
      await navigator.clipboard.writeText(href);
      setShare("");
      setFeedback(
        "Enlace copiado. Se necesita acceso administrativo para abrirlo.",
      );
    } catch {
      setShare(href);
      setFeedback("Copiá este enlace para compartir la postulación.");
    }
  }
  return (
    <article
      id={"postulante-" + id}
      className={
        "min-w-0 rounded-lg border p-4 " +
        (highlight ? "border-blue bg-mint/35" : "border-line bg-white")
      }
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="min-w-0 font-semibold text-navy [overflow-wrap:anywhere]">
          {name}
        </h3>
        {dismissed && (
          <span className="rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
            Descartada
          </span>
        )}
      </div>
      <dl className="my-3 grid gap-1.5 text-sm [overflow-wrap:anywhere]">
        <div>
          <dt className="inline font-semibold">Correo </dt>
          <dd className="inline">{email || "Sin informar"}</dd>
        </div>
        <div>
          <dt className="inline font-semibold">Teléfono </dt>
          <dd className="inline">{phone || "Sin informar"}</dd>
        </div>
        <div>
          <dt className="inline font-semibold">Fecha </dt>
          <dd className="inline">
            <time dateTime={createdAt}>{displayDate(createdAt)}</time>
          </dd>
        </div>
      </dl>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={change}
          aria-disabled={busy}
          className={quick}
        >
          {dismissed ? (
            <RotateCcw size={15} aria-hidden />
          ) : (
            <UserMinus size={15} aria-hidden />
          )}
          {dismissed ? "Restaurar" : "Descartar"}
        </button>
        <button type="button" className={quick} onClick={copyLink}>
          <LinkIcon size={15} aria-hidden />
          Copiar enlace
        </button>
        <a
          className={quick}
          href={"/api/admin/postulaciones/" + encodeURIComponent(id) + "/pdf"}
          download
        >
          <Download size={15} aria-hidden />
          Descargar PDF
        </a>
      </div>
      <div className="mt-2">
        <ApplicantEmail id={id} />
      </div>
      {feedback && (
        <p role="status" className="mt-2 text-sm">
          {feedback}
        </p>
      )}
      {share && (
        <label className="mt-2 block text-sm">
          Enlace de la postulación
          <input
            className="block w-full rounded border border-line p-2"
            readOnly
            value={share}
            onFocus={(e) => e.target.select()}
          />
        </label>
      )}
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-800">
          {error}
        </p>
      )}
    </article>
  );
}
