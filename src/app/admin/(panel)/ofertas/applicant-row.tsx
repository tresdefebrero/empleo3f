"use client";
import { Link } from "@/components/ui/Link";
import { Paragraph } from "@/components/ui/Typography";
import { TableCell, TableHeader } from "@/components/ui/DataTable";
import { Button, Input } from "@/components/ui/Controls";

import { ApplicationReview } from "../postulaciones/application-review";
import { notifyAdmin } from "@/app/admin/AdminToast";
import { useId, useRef, useState, type Ref, type FormEvent } from "react";
import { ActionTooltip } from "@/components/ui/ActionTooltip";

import {
  Download,
  LinkIcon,
  Mail,
  RotateCcw,
  UserMinus,
} from "@/assets/icons";

export type Applicant = {
  id: string;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
  dismissed: boolean;
  reviewedAt: string | null;
};
const quick =
  "inline-flex size-10 shrink-0 items-center justify-center gap-1.5 rounded-md border border-line bg-white px-2.5 py-1 text-sm font-semibold text-navy hover:bg-mint disabled:opacity-60";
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
function ApplicantEmail({ id, formId }: { id: string; formId: string }) {
  const [to, setTo] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const request = useRef({ to: "", requestId: "" });
  const pending = useRef(false);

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
      const message =
        body.status === "sent"
          ? "La ficha ya se envió a " + recipient + "."
          : body.changed === false
            ? "El correo con la ficha ya estaba en cola para " + recipient + "."
            : "Correo con la ficha en cola para " + recipient + ".";
      setResult(message);
      notifyAdmin({
        tone:
          body.changed === false || body.status === "sent" ? "info" : "success",
        message,
      });
    } catch (err) {
      const message =
        err instanceof Error && !(err instanceof TypeError)
          ? err.message
          : "No se pudo confirmar el envío. Volvé a intentarlo.";
      setError(message);
      notifyAdmin({ tone: "error", message });
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return (
    <form
      id={formId}
      onSubmit={send}
      className="mt-2 grid gap-2 rounded-lg border border-line bg-paper p-3"
    >
      <label className="text-sm font-semibold">
        Correo del destinatario
        <Input
          variant="rounded"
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
      <Paragraph className="text-xs leading-relaxed text-slate-700">
        El correo incluirá la ficha de la postulación y el CV en PDF.
      </Paragraph>
      <Button
        variant="custom"
        type="submit"
        disabled={busy || !!result}
        className="min-h-10 justify-self-start rounded bg-navy px-3 text-sm font-semibold text-white disabled:opacity-60"
      >
        {busy ? "Enviando…" : "Enviar correo"}
      </Button>
      {result && (
        <Paragraph role="status" className="text-sm text-navy">
          {result}
        </Paragraph>
      )}
      {error && (
        <Paragraph role="alert" variant="error">
          {error}
        </Paragraph>
      )}
    </form>
  );
}
export function ApplicantRow({
  application,
  endpoint,
  shareRoute,
  highlight,
  rowRef,
  onChanged,
  onReviewed,
}: {
  application: Applicant;
  endpoint: string;
  shareRoute: string;
  highlight: boolean;
  rowRef?: Ref<HTMLTableRowElement>;
  onChanged: (dismissed: boolean) => void;
  onReviewed: (date: string | null) => void;
}) {
  const [emailOpen, setEmailOpen] = useState(false);
  const formId = useId();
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
      const message =
        body.changed === false
          ? "La postulación de " +
            name +
            " ya estaba " +
            (body.dismissed ? "descartada." : "activa.")
          : "Se " +
            (body.dismissed ? "descartó" : "restauró") +
            " la postulación de " +
            name +
            ".";
      notifyAdmin({
        tone: body.changed === false ? "info" : "success",
        message,
      });
    } catch (error) {
      const message =
        error instanceof Error && !(error instanceof TypeError)
          ? error.message
          : "No se pudo actualizar la postulación. Volvé a intentarlo.";
      setError(message);
      notifyAdmin({ tone: "error", message });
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
    <>
      <tr
        id={"postulante-" + id}
        ref={rowRef}
        className={highlight ? "bg-mint" : undefined}
      >
        <TableHeader
          scope="row"
          className="text-navy [overflow-wrap:anywhere]"
        >
          {name}
        </TableHeader>
        <TableCell className="[overflow-wrap:anywhere]">
          {email || "Sin informar"}
          <br />
          {phone || "Sin informar"}
        </TableCell>
        <TableCell>
          <time dateTime={createdAt}>{displayDate(createdAt)}</time>
        </TableCell>
        <TableCell>
          <ApplicationReview
            compact
            id={id}
            name={name}
            dismissed={dismissed}
            reviewedAt={application.reviewedAt}
            onReviewed={onReviewed}
          />
        </TableCell>
        <TableCell>
          <div className="flex gap-1">
            <ActionTooltip label={dismissed ? "Restaurar" : "Descartar"}>
              <Button
                variant="custom"
                type="button"
                onClick={change}
                aria-disabled={busy}
                className={quick}
              >
                {dismissed ? (
                  <RotateCcw size={16} aria-hidden />
                ) : (
                  <UserMinus size={16} aria-hidden />
                )}
              </Button>
            </ActionTooltip>
            <ActionTooltip label="Copiar enlace">
              <Button variant="custom" type="button" className={quick} onClick={copyLink}>
                <LinkIcon size={16} aria-hidden />
              </Button>
            </ActionTooltip>
            <ActionTooltip label="Descargar PDF">
              <Link navigation="native"
                className={quick}
                href={
                  "/api/admin/postulaciones/" + encodeURIComponent(id) + "/pdf"
                }
                download
              >
                <Download size={16} aria-hidden />
              </Link>
            </ActionTooltip>
            <ActionTooltip label="Enviar por correo">
              <Button
                variant="custom"
                className={quick}
                type="button"
                aria-controls={formId}
                aria-expanded={emailOpen}
                onClick={() => setEmailOpen((v) => !v)}
              >
                <Mail size={16} aria-hidden />
              </Button>
            </ActionTooltip>
          </div>
        </TableCell>
      </tr>
      <tr hidden={!(emailOpen || feedback || share || error)}>
        <TableCell colSpan={5}>
          <div hidden={!emailOpen}>
            <ApplicantEmail id={id} formId={formId} />
          </div>
          {feedback && (
            <Paragraph role="status" className="mt-2 text-sm">
              {feedback}
            </Paragraph>
          )}
          {share && (
            <label className="mt-2 block text-sm">
              Enlace de la postulación
              <Input
                variant="rounded"
                readOnly
                value={share}
                onFocus={(e) => e.target.select()}
              />
            </label>
          )}
          {error && (
            <Paragraph role="alert" variant="error" className="mt-2">
              {error}
            </Paragraph>
          )}
        </TableCell>
      </tr>
    </>
  );
}
