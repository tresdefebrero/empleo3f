"use client";

import { useToast } from "@/hooks/feedback/useToast";
import { apiMessage } from "@/lib/api/client";
import { requestApplicantDismissal } from "@/services/applications/applicant-client";
import type { ApplicantRowActionOptions } from "@/types/applications/applicant-actions";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";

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
      setFeedback(t("linkCopied"));
    } catch {
      setShare(href);
      setFeedback(t("manualLinkCopy"));
    }
  }

  return { busy, feedback, share, error, change, copyLink };
}
