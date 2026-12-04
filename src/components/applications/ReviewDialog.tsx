"use client";

import { flipChevron } from "@/assets/animations/svg-motion";
import { Check, ChevronDown, Download, X } from "@/assets/icons";
import { ActionTooltip } from "@/components/ui/ActionTooltip";
import { Button } from "@/components/ui/Controls";
import { Dialog, DialogBody, DialogClose, DialogHeader } from "@/components/ui/Dialog";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { useApplicationDetails } from "@/hooks/applications/useApplicationDetails";
import type { ApplicationAnswer } from "@/types/applications/contracts";
import type { ReviewDialogProps } from "@/types/applications/review-ui";
import { useId } from "react";
import { useModalDialog } from "@/hooks/dialog/useModalDialog";
import { useTranslations } from "next-intl";

function answerText(answer: ApplicationAnswer["answer"], full: boolean, fallback: string) {
  const text = (Array.isArray(answer) ? answer.join(", ") : answer) || fallback;
  return !full && text.length > 160 ? text.slice(0, 157).trimEnd() + "…" : text;
}

export function ReviewDialog({ id, name, onClose, change, updating }: ReviewDialogProps) {
  const t = useTranslations("adminApplications");
  const ref = useModalDialog();
  const title = useId();
  const answersId = useId();
  const hintId = useId();
  const {
    record, loadError, retry, more, answers, answersError, toggleAnswers,
    downloading, download, review,
  } = useApplicationDetails(id, change);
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
          <Paragraph variant="small" tone="brand" weight="semibold">
            {t("review.title")}
          </Paragraph>
          <Heading
            as="h2"
            id={title}
            variant="card"
            tone="brand"
            className="mt-1 wrap-anywhere"
          >
            {record?.name ?? name}
          </Heading>
        </div>
        <DialogClose
          label={t("review.close")}
          className="hover:bg-white"
          onClick={() => ref.current?.close()}
        />
      </DialogHeader>
      <DialogBody className="p-4 sm:p-5">
        {loadError ? (
          <div>
            <Paragraph role="alert">{loadError}</Paragraph>
            <Button variant="text" onClick={retry}>
              {t("review.retry")}
            </Button>
          </div>
        ) : !record ? (
          <Paragraph role="status">{t("review.loading")}</Paragraph>
        ) : (
          <>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              {[
                [t("columns.offer"), record.jobTitle],
                [t("review.appliedAt"), t("utc", { date: record.createdAt })],
                [t("review.email"), record.email],
                [t("review.phone"), record.phone],
                [
                  t("columns.status"),
                  t(record.dismissed ? "status.dismissed" : record.reviewedAt ? "status.reviewed" : "status.new"),
                ],
                ...(record.reviewedAt
                  ? [[t("review.reviewedAt"), t("utc", { date: record.reviewedAt })]]
                  : []),
              ].map(([key, value]) => (
                <div key={key}>
                  <dt className="font-semibold text-navy">{key}</dt>
                  <dd className="mt-0.5 wrap-anywhere">
                    {value || t("unknown")}
                  </dd>
                </div>
              ))}
            </dl>
            <section className="mt-5 border-t border-line pt-4">
              <Heading as="h3" variant="label" tone="brand">
                {t("review.answers")}
              </Heading>
              <div id={answersId}>
                {answersError && more ? (
                  <Paragraph role="alert">{answersError}</Paragraph>
                ) : !answers ? (
                  <Paragraph role="status">{t("review.loadingAnswers")}</Paragraph>
                ) : answers.length ? (
                  <dl className="mt-2 space-y-2 text-sm">
                    {answers.map((a, i) => (
                      <div key={i}>
                        <dt className="font-semibold">{a.label}</dt>
                        <dd className="whitespace-pre-line wrap-anywhere">
                          {answerText(a.answer, more, t("review.emptyAnswer"))}
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <Paragraph variant="small">
                    {t(record.answerCount ? "review.answersElsewhere" : "review.emptyAnswers")}
                  </Paragraph>
                )}
              </div>
              {record.answerCount > 0 && (
                <Button
                  variant="text"
                  type="button"
                  aria-expanded={more}
                  aria-controls={answersId}
                  onClick={toggleAnswers}
                  className="mt-2 inline-flex min-h-10 items-center gap-1"
                >
                  {more
                    ? t("review.summary")
                    : t("review.allAnswers", { count: record.answerCount })}
                  <ChevronDown size={15} className={more ? flipChevron : ""} />
                </Button>
              )}
            </section>
          </>
        )}
      </DialogBody>
      {record && (
        <footer className="shrink-0 border-t border-line bg-white p-4 sm:px-5">
          <Paragraph id={hintId} variant="small" tone="secondary" className="mb-2">
            {t(
              record.dismissed
                ? "review.dismissedHint"
                : record.reviewedAt
                  ? "review.reviewedHint"
                  : !record.cvUrl
                    ? "review.missingCvHint"
                    : record.canReview
                      ? "review.canReviewHint"
                      : "review.mustDownloadHint",
            )}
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
                {t(downloading ? "review.downloading" : "review.downloadCv")}
              </Button>
            )}
            {!record.dismissed &&
              (record.reviewedAt ? (
                <ActionTooltip label={t("review.undo", { name })}>
                  <Button
                    variant="secondary"
                    className="px-3!"
                    type="button"
                    disabled={updating}
                    onClick={() => void review(false)}
                  >
                    <X size={16} />
                  </Button>
                </ActionTooltip>
              ) : (
                <Button
                  type="button"
                  disabled={!record.canReview || updating || downloading}
                  aria-describedby={hintId}
                  onClick={() => void review(true)}
                >
                  <Check size={17} />
                  {t("review.markReviewed")}
                </Button>
              ))}
          </div>
        </footer>
      )}
    </Dialog>
  );
}
