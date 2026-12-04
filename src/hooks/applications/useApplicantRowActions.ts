"use client";

import { usePendingTask } from "@/hooks/async/usePendingTask";
import { useToast } from "@/hooks/feedback/useToast";
import { apiMessage } from "@/lib/api/client";
import { requestApplicantDismissal } from "@/services/applications/client/applicant";
import type { ApplicantRowActionOptions } from "@/types/applications/applicant-actions";
import { useTranslations } from "next-intl";
import { useState } from "react";

export function useApplicantRowActions({
  id,
  name,
  dismissed,
  endpoint,
  shareRoute,
  onChanged,
}: ApplicantRowActionOptions) {
  const t = useTranslations("adminApplicationFeedback");
  const notify = useToast();
  const { pending: busy, run } = usePendingTask();
  const [feedback, setFeedback] = useState("");
  const [share, setShare] = useState("");
  const [error, setError] = useState("");
  async function change() {
    await run(async () => {
      setError("");
      setFeedback("");
      try {
        const body = await requestApplicantDismissal(
          endpoint,
          id,
          !dismissed,
          t("applicationUpdateFailed"),
        );
        onChanged(body.dismissed);
        const key =
          body.changed === false
            ? body.dismissed
              ? "alreadyDismissed"
              : "alreadyActive"
            : body.dismissed
              ? "dismissed"
              : "restored";
        const message = t(key, { name });
        notify({
          tone: body.changed === false ? "info" : "success",
          message,
        });
      } catch (error) {
        const message = apiMessage(error, t("applicationUpdateFailed"));
        setError(message);
        notify({ tone: "error", message });
      }
    });
  }

  async function copyLink() {
    const href = new URL(shareRoute, window.location.origin).href;
    setFeedback("");
    setError("");
    try {
      await navigator.clipboard.writeText(href);
      setShare("");
      setFeedback(t("linkCopied"));
    } catch {
      setShare(href);
      setFeedback(t("manualLinkCopy"));
    }
  }

  return { busy, feedback, share, error, change, copyLink };
}
