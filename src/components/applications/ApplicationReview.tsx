"use client";

import { Check, X } from "@/assets/icons";
import { ActionTooltip } from "@/components/ui/ActionTooltip";
import { Button } from "@/components/ui/Controls";
import { TableCell } from "@/components/ui/DataTable";
import { useApplicationReview } from "@/hooks/applications/useApplicationReview";
import type { ApplicationReviewProps } from "@/types/applications/review-ui";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { createPortal } from "react-dom";
import { ReviewDialog } from "./ReviewDialog";

export function ApplicationReview({
  id,
  name,
  reviewedAt,
  dismissed,
  compact = false,
  onReviewed,
}: ApplicationReviewProps) {
  const t = useTranslations("adminApplications");
  const [open, setOpen] = useState(false);
  const { change, pending } = useApplicationReview(id, name, onReviewed);
  const details = (
    <Button
      variant="text"
      type="button"
      className="min-h-10"
      aria-haspopup="dialog"
      aria-label={t("review.detailsFor", { name })}
      onClick={() => setOpen(true)}
    >
      {t("review.details")}
    </Button>
  );
  const status = (
    <div className="flex flex-wrap items-center gap-1">
      {dismissed ? (
        <span>{t("status.dismissed")}</span>
      ) : reviewedAt ? (
        <>
          <span className="inline-flex items-center gap-1">
            <Check size={15} aria-hidden />
            {t("status.reviewed")}
          </span>
          <ActionTooltip label={t("review.undo", { name })}>
            <Button
              variant="icon"
              type="button"
              className="size-8! hover:bg-mint"
              disabled={pending}
              onClick={() => void change(false)}
            >
              <X size={14} aria-hidden />
            </Button>
          </ActionTooltip>
        </>
      ) : (
        <Button
          variant="text"
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          aria-label={t("review.startFor", { name })}
          className="min-h-10"
        >
          {t("review.start")}
        </Button>
      )}
      {!compact && reviewedAt && !dismissed && (
        <small className="basis-full text-slate-600">{t("utc", { date: reviewedAt })}</small>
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
