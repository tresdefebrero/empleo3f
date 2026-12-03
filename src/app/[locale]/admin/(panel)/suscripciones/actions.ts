"use server";
import { auditMutation } from "@/lib/admin/admin-audit";

import type { ToastNotice } from "@/hooks/feedback/useToast";
import { getTranslations } from "next-intl/server";
import { newsletterFrequency } from "@/schemas/subscriptions/frequency";
import { revalidateLocalized } from "@/lib/navigation/revalidate-localized";
import { requireAdmin } from "@/lib/auth/admin-session";
import { db } from "@/lib/data/db";
import {
  setupMail,
  setNewsletterFrequency,
} from "@/services/subscriptions/subscriptions";

export async function saveFrequency(
  _previous: ToastNotice | null,
  formData: FormData,
): Promise<ToastNotice> {
  const actor = await requireAdmin();
  const t = await getTranslations("adminSubscriptionFeedback");
  const parsed = newsletterFrequency.safeParse(formData.get("frequency"));
  if (!parsed.success) return { tone: "error", message: t("selectFrequency") };
  const frequency = parsed.data;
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
