"use client";
import {
  Dialog,
  DialogHeader,
  DialogBody,
  DialogClose,
} from "@/components/ui/Dialog";
import { flipChevron } from "@/assets/animations/svg-motion";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { TableCell } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Controls";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import {
  AdminResponseError,
  readAdminResponse,
  responseMessage,
} from "@/lib/admin-response";
import { focus, link } from "@/constants/ui/municipal";
import { Check, ChevronDown, Download, X } from "@/assets/icons";
import { useToast } from "@/hooks/feedback/useToast";

import { ActionTooltip } from "@/components/ui/ActionTooltip";

type Answer = { label: string; answer: string | string[] };
type Detail = {
  id: string;
  name: string;
  email: string;
  phone: string;
  jobTitle: string;
  createdAt: string;
  reviewedAt: string | null;
  dismissed: boolean;
  canReview: boolean;
  cvUrl: string | null;
  answers: Answer[];
  answerCount: number;
};
type Review = {
  reviewedAt: string | null;
  changed: boolean;
  canReview: boolean;
};
const endpoint = (id: string) =>
  "/api/admin/postulaciones/" + encodeURIComponent(id);
function answerText(answer: Answer["answer"], full: boolean) {
  const text =
    (Array.isArray(answer) ? answer.join(", ") : answer) || "Sin respuesta";
  return !full && text.length > 160 ? text.slice(0, 157).trimEnd() + "…" : text;
}
export function ApplicationReview({
  id,
  name,
  reviewedAt,
  dismissed,
  compact = false,
  onReviewed,
}: {
  id: string;
  name: string;
  reviewedAt: string | null;
  dismissed: boolean;
  compact?: boolean;
  onReviewed?: (date: string | null) => void;
}) {
  const t = useTranslations("adminApplicationFeedback");
  const notify = useToast();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const inflight = useRef(false);
  const router = useRouter();
  async function change(reviewed: boolean) {
    if (inflight.current) return;
    inflight.current = true;
    setPending(true);
    try {
      const response = await fetch(endpoint(id), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewed }),
      });
      const result = await readAdminResponse<Review>(
        response,
        t(
          response.status === 401
            ? "sessionExpired"
            : "applicationUpdateFailed",
        ),
      );
      onReviewed?.(result.reviewedAt);
      notify({
        tone: result.changed ? "success" : "info",
        message: result.changed
          ? t(reviewed ? "reviewed" : "unreviewed", { name })
          : t(result.reviewedAt ? "alreadyReviewed" : "alreadyUnreviewed"),
      });
      router.refresh();
      return result;
    } catch (error) {
      notify({
        tone: "error",
        message: responseMessage(error, t("connectionFailed")),
      });
    } finally {
      inflight.current = false;
      setPending(false);
    }
  }
  const details = (
    <Button
      variant="custom"
      type="button"
      className={link + " min-h-10"}
      aria-haspopup="dialog"
      onClick={() => setOpen(true)}
    >
      Detalles<span className="sr-only"> de {name}</span>
    </Button>
  );
  const status = (
    <div className="flex flex-wrap items-center gap-1">
      {dismissed ? (
        <span>Descartada</span>
      ) : reviewedAt ? (
        <>
          <span className="inline-flex items-center gap-1">
            <Check size={15} aria-hidden />
            Revisada
          </span>
          <ActionTooltip label={"Deshacer la revisión de " + name}>
            <Button
              variant="custom"
              type="button"
              className={
                focus +
                " grid size-8 shrink-0 place-items-center rounded-full hover:bg-mint"
              }
              disabled={pending}
              onClick={() => void change(false)}
            >
              <X size={14} aria-hidden />
            </Button>
          </ActionTooltip>
        </>
      ) : (
        <Button
          variant="custom"
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          className={link + " min-h-10"}
        >
          Revisar<span className="sr-only"> la postulación de {name}</span>
        </Button>
      )}
      {!compact && reviewedAt && !dismissed && (
        <small className="basis-full text-slate-600">{reviewedAt} UTC</small>
      )}
    </div>
  );
  return (
    <>
      {compact ? (
        <div className="flex items-center gap-2">
          {details}
          {status}
        </div>
      ) : (
        <>
          <TableCell>{details}</TableCell>
          <TableCell>{status}</TableCell>
        </>
      )}
      {open &&
        createPortal(
          <ReviewDialog
            id={id}
            name={name}
            onClose={() => setOpen(false)}
            change={change}
            updating={pending}
          />,
          document.body,
        )}
    </>
  );
}

function ReviewDialog({
  id,
  name,
  onClose,
  change,
  updating,
}: {
  id: string;
  name: string;
  onClose: () => void;
  change: (reviewed: boolean) => Promise<Review | undefined>;
  updating: boolean;
}) {
  const t = useTranslations("adminApplicationFeedback");
  const notify = useToast();
  const ref = useRef<HTMLDialogElement>(null);
  const title = useId(),
    answersId = useId(),
    hintId = useId();
  const [record, setRecord] = useState<Detail | null>(null),
    [loadError, setLoadError] = useState(""),
    [attempt, retry] = useState(0);
  const [more, setMore] = useState(false),
    [all, setAll] = useState<Answer[] | null>(null),
    [answersError, setAnswersError] = useState("");
  const [downloading, setDownloading] = useState(false);
  const downloadLock = useRef(false);
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);
  useEffect(() => {
    const abort = new AbortController();
    setLoadError("");
    fetch(endpoint(id), { cache: "no-store", signal: abort.signal })
      .then((response) =>
        readAdminResponse<Detail>(
          response,
          t(
            response.status === 401
              ? "sessionExpired"
              : "applicationLoadFailed",
          ),
        ),
      )
      .then((data) => {
        if (!abort.signal.aborted) setRecord(data);
      })
      .catch((e) => {
        if (!abort.signal.aborted)
          setLoadError(responseMessage(e, t("connectionFailed")));
      });
    return () => abort.abort();
  }, [id, attempt, t]);
  useEffect(() => {
    if (!more || all) return;
    const abort = new AbortController();
    setAnswersError("");
    fetch(endpoint(id) + "?details=1", {
      cache: "no-store",
      signal: abort.signal,
    })
      .then((response) =>
        readAdminResponse<Detail>(
          response,
          t(
            response.status === 401
              ? "sessionExpired"
              : "applicationLoadFailed",
          ),
        ),
      )
      .then((data) => {
        if (!abort.signal.aborted) setAll(data.answers);
      })
      .catch((e) => {
        if (!abort.signal.aborted)
          setAnswersError(responseMessage(e, t("connectionFailed")));
      });
    return () => abort.abort();
  }, [id, more, all, t]);
  async function download() {
    if (!record?.cvUrl || downloadLock.current) return;
    downloadLock.current = true;
    setDownloading(true);
    try {
      const res = await fetch(record.cvUrl, { cache: "no-store" });
      if (
        res.status !== 200 ||
        !res.headers
          .get("content-type")
          ?.toLowerCase()
          .includes("application/pdf")
      )
        throw new AdminResponseError(t("cvDownloadFailed"));
      const file = await res.blob();
      if (!file.size) throw new AdminResponseError(t("emptyCv"));
      const url = URL.createObjectURL(file);
      const a = document.createElement("a");
      a.href = url;
      a.download = "curriculum.pdf";
      document.body.append(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      setRecord(
        (previous) =>
          previous && { ...previous, canReview: !previous.dismissed },
      );
    } catch (error) {
      notify({
        tone: "error",
        message: responseMessage(error, t("connectionFailed")),
      });
    } finally {
      setDownloading(false);
      downloadLock.current = false;
    }
  }
  const answers = more ? all : record?.answers;
  return (
    <Dialog
      variant="table"
      ref={ref}
      aria-labelledby={title}
      onClose={(e) => {
        e.stopPropagation();
        onClose();
      }}
      className="max-h-[92dvh] w-[min(39rem,calc(100vw-1rem))] max-w-[calc(100vw-1rem)]"
    >
      <DialogHeader>
        <div className="min-w-0">
          <Paragraph className="text-sm font-semibold text-navy">
            Ficha de postulación
          </Paragraph>
          <Heading
            as="h2"
            id={title}
            className="mt-1 text-xl font-semibold wrap-anywhere text-navy"
          >
            {record?.name ?? name}
          </Heading>
        </div>
        <DialogClose
          label="Cerrar ficha"
          className="hover:bg-white"
          onClick={() => ref.current?.close()}
        />
      </DialogHeader>
      <DialogBody className="p-4 sm:p-5">
        {loadError ? (
          <div>
            <Paragraph role="alert">{loadError}</Paragraph>
            <Button
              variant="custom"
              className={link}
              onClick={() => retry((n) => n + 1)}
            >
              Volver a intentar
            </Button>
          </div>
        ) : !record ? (
          <Paragraph role="status">Cargando ficha…</Paragraph>
        ) : (
          <>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              {[
                ["Oferta", record.jobTitle],
                ["Fecha de postulación", record.createdAt + " UTC"],
                ["Correo electrónico", record.email],
                ["Teléfono", record.phone],
                [
                  "Estado",
                  record.dismissed
                    ? "Descartada"
                    : record.reviewedAt
                      ? "Revisada"
                      : "Nueva",
                ],
                ...(record.reviewedAt
                  ? [["Fecha de revisión", record.reviewedAt + " UTC"]]
                  : []),
              ].map(([key, value]) => (
                <div key={key}>
                  <dt className="font-semibold text-navy">{key}</dt>
                  <dd className="mt-0.5 wrap-anywhere">
                    {value || "Sin informar"}
                  </dd>
                </div>
              ))}
            </dl>
            <section className="mt-5 border-t border-line pt-4">
              <Heading as="h3" className="font-semibold text-navy">
                Respuestas del formulario
              </Heading>
              <div id={answersId}>
                {answersError && more ? (
                  <Paragraph role="alert">{answersError}</Paragraph>
                ) : !answers ? (
                  <Paragraph role="status">Cargando respuestas…</Paragraph>
                ) : answers.length ? (
                  <dl className="mt-2 space-y-2 text-sm">
                    {answers.map((a, i) => (
                      <div key={i}>
                        <dt className="font-semibold">{a.label}</dt>
                        <dd className="whitespace-pre-line wrap-anywhere">
                          {answerText(a.answer, more)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <Paragraph className="text-sm">
                    {record.answerCount
                      ? "Podés consultar las respuestas en el formulario completo."
                      : "Sin respuestas registradas."}
                  </Paragraph>
                )}
              </div>
              {record.answerCount > 0 && (
                <Button
                  variant="custom"
                  type="button"
                  aria-expanded={more}
                  aria-controls={answersId}
                  onClick={() => setMore((v) => !v)}
                  className={
                    link + " mt-2 inline-flex min-h-10 items-center gap-1"
                  }
                >
                  {more
                    ? "Volver al resumen"
                    : "Ver todas las respuestas (" + record.answerCount + ")"}
                  <ChevronDown size={15} className={more ? flipChevron : ""} />
                </Button>
              )}
            </section>
          </>
        )}
      </DialogBody>
      {record && (
        <footer className="shrink-0 border-t border-line bg-white p-4 sm:px-5">
          <Paragraph id={hintId} variant="detail" className="mb-2">
            {record.dismissed
              ? "Esta postulación está descartada."
              : record.reviewedAt
                ? "Esta postulación ya está revisada."
                : !record.cvUrl
                  ? "Esta postulación no tiene un CV disponible."
                  : record.canReview
                    ? "Ya descargaste el CV. Podés marcar la postulación como revisada."
                    : "Descargá el CV para habilitar la revisión."}
          </Paragraph>
          <div className="flex flex-wrap gap-2">
            {record.cvUrl && (
              <Button
                variant="secondary"
                type="button"
                disabled={downloading}
                onClick={download}
              >
                <Download size={17} />
                {downloading ? "Descargando…" : "Descargar CV"}
              </Button>
            )}
            {!record.dismissed &&
              (record.reviewedAt ? (
                <ActionTooltip label={"Deshacer la revisión de " + name}>
                  <Button
                    variant="secondary"
                    className="px-3!"
                    type="button"
                    disabled={updating}
                    onClick={async () => {
                      const r = await change(false);
                      if (r)
                        setRecord({
                          ...record,
                          reviewedAt: r.reviewedAt,
                          canReview: r.canReview,
                        });
                    }}
                  >
                    <X size={16} />
                  </Button>
                </ActionTooltip>
              ) : (
                <Button
                  type="button"
                  disabled={!record.canReview || updating || downloading}
                  aria-describedby={hintId}
                  onClick={async () => {
                    const r = await change(true);
                    if (r)
                      setRecord({
                        ...record,
                        reviewedAt: r.reviewedAt,
                        canReview: r.canReview,
                      });
                  }}
                >
                  <Check size={17} />
                  Marcar como revisada
                </Button>
              ))}
          </div>
        </footer>
      )}
    </Dialog>
  );
}
