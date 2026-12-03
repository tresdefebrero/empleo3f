"use client";

import { useToast } from "@/hooks/feedback/useToast";
import { apiMessage } from "@/lib/api/client";
import { fetchApplicationCv, fetchApplicationDetail } from "@/services/applications/review-client";
import type { ApplicationAnswer, ApplicationDetail } from "@/types/applications/contracts";
import type { ReviewDialogProps } from "@/types/applications/review-ui";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

export function useApplicationDetails(id: string, change: ReviewDialogProps["change"]) {
  const t = useTranslations("adminApplicationFeedback");
  const notify = useToast();
  const [record, setRecord] = useState<ApplicationDetail | null>(null);
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [more, setMore] = useState(false);
  const [all, setAll] = useState<ApplicationAnswer[] | null>(null);
  const [answersError, setAnswersError] = useState("");
  const [downloading, setDownloading] = useState(false);
  const downloadLock = useRef(false);

  useEffect(() => {
    const abort = new AbortController();
    setLoadError("");
    fetchApplicationDetail(id, false, abort.signal, {
      expired: t("sessionExpired"),
      failed: t("applicationLoadFailed"),
    })
      .then((data) => {
        if (!abort.signal.aborted) setRecord(data);
      })
      .catch((error) => {
        if (!abort.signal.aborted) setLoadError(apiMessage(error, t("connectionFailed")));
      });
    return () => abort.abort();
  }, [id, attempt, t]);

  useEffect(() => {
    if (!more || all) return;
    const abort = new AbortController();
    setAnswersError("");
    fetchApplicationDetail(id, true, abort.signal, {
      expired: t("sessionExpired"),
      failed: t("applicationLoadFailed"),
    })
      .then((data) => {
        if (!abort.signal.aborted) setAll(data.answers);
      })
      .catch((error) => {
        if (!abort.signal.aborted) setAnswersError(apiMessage(error, t("connectionFailed")));
      });
    return () => abort.abort();
  }, [id, more, all, t]);

  async function download() {
    if (!record?.cvUrl || downloadLock.current) return;
    downloadLock.current = true;
    setDownloading(true);

    try {
      const file = await fetchApplicationCv(record.cvUrl, t("cvDownloadFailed"), t("emptyCv"));
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = "curriculum.pdf";
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
      setRecord((previous) => previous && ({ ...previous, canReview: !previous.dismissed }));
    } catch (error) {
      notify({ tone: "error", message: apiMessage(error, t("connectionFailed")) });
    } finally {
      downloadLock.current = false;
      setDownloading(false);
    }
  }

  async function review(reviewed: boolean) {
    const result = await change(reviewed);
    if (result) {
      setRecord((previous) => previous && ({
        ...previous,
        reviewedAt: result.reviewedAt,
        canReview: result.canReview,
      }));
    }
  }

  return {
    record, loadError, more, answersError, downloading, download, review,
    answers: more ? all : record?.answers,
    retry: () => setAttempt((previous) => previous + 1),
    toggleAnswers: () => setMore((previous) => !previous),
  };
}
