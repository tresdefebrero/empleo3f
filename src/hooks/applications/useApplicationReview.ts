"use client";

import { useToast } from "@/hooks/feedback/useToast";
import { useRouter } from "@/i18n/navigation";
import { apiMessage } from "@/lib/api/client";
import { requestApplicationReview } from "@/services/applications/review-client";
import type { ApplicationReviewProps } from "@/types/applications/review-ui";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";

export function useApplicationReview(
  id: string,
  name: string,
  onReviewed?: ApplicationReviewProps["onReviewed"],
) {
  const t = useTranslations("adminApplicationFeedback");
  const notify = useToast();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const inFlight = useRef(false);

  async function change(reviewed: boolean) {
    if (inFlight.current) return;
    inFlight.current = true;
    setPending(true);

    try {
      const result = await requestApplicationReview(id, reviewed, {
        expired: t("sessionExpired"),
        failed: t("applicationUpdateFailed"),
      });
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
      notify({ tone: "error", message: apiMessage(error, t("connectionFailed")) });
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  return { change, pending };
}
