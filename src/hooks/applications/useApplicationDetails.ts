"use client";

import { usePendingTask } from "@/hooks/async/usePendingTask";
import { useToast } from "@/hooks/feedback/useToast";
import { apiMessage } from "@/lib/api/client";
import { downloadBlob } from "@/lib/browser/download";
import { fetchApplicationCv, fetchApplicationDetail } from "@/services/applications/client/review";
import type { ApplicationAnswer, ApplicationDetail } from "@/types/applications/contracts";
import type { ReviewDialogProps } from "@/types/applications/review-ui";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

export function useApplicationDetails(id: string, change: ReviewDialogProps["change"]) {
  const t = useTranslations("adminApplicationFeedback");
  const notify = useToast();
  const [record, setRecord] = useState<ApplicationDetail | null>(null);
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [more, setMore] = useState(false);
  const [all, setAll] = useState<ApplicationAnswer[] | null>(null);
  const [answersError, setAnswersError] = useState("");
  const { pending: downloading, run } = usePendingTask();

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
    const url = record?.cvUrl;
    if (!url) return;
    await run(async () => {
      try {
        const file = await fetchApplicationCv(url, t("cvDownloadFailed"), t("emptyCv"));
        downloadBlob(file, "curriculum.pdf");
        setRecord((previous) => previous && ({ ...previous, canReview: !previous.dismissed }));
      } catch (error) {
        notify({ tone: "error", message: apiMessage(error, t("connectionFailed")) });
      }
    });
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
