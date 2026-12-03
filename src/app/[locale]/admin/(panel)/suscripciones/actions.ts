"use server";
import { auditMutation } from "@/lib/admin-audit";

import type { ToastNotice } from "@/hooks/feedback/useToast";
import { getTranslations } from "next-intl/server";
import { revalidateLocalized } from "@/lib/revalidate-localized";
import { requireAdmin } from "@/lib/admin-session";
import { db } from "@/lib/db";
import { setupMail, setNewsletterFrequency } from "@/services/subscriptions";

export async function saveFrequency(
  _previous: ToastNotice | null,
  formData: FormData,
): Promise<ToastNotice> {
  const actor = await requireAdmin();
  const t = await getTranslations("adminSubscriptionFeedback");
  const frequency = formData.get("frequency");
  if (frequency !== "daily" && frequency !== "weekly")
    return { tone: "error", message: t("selectFrequency") };
  setupMail(db());
  let changed;
  try {
    changed = auditMutation(db(), actor, "newsletter.frequency", () =>
      setNewsletterFrequency(db(), frequency),
    );
  } catch {
    return {
      tone: "error",
      message: t("frequencyFailed"),
    };
  }
  await revalidateLocalized(["/admin/suscripciones"]);
  return {
    tone: changed ? "success" : "info",
    message: t(changed ? "frequencySaved" : "frequencyUnchanged", {
      frequency,
    }),
  };
}
