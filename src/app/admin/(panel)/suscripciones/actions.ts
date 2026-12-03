"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-session";
import { db } from "@/lib/db";
import { setNewsletterFrequency } from "@/services/subscriptions";

export async function saveFrequency(_previous: string, formData: FormData) {
  await requireAdmin();
  const frequency = formData.get("frequency");
  if (frequency !== "daily" && frequency !== "weekly")
    return "Elegí una frecuencia de envío.";
  setNewsletterFrequency(db(), frequency);
  revalidatePath("/admin/suscripciones");
  return frequency === "daily"
    ? "Se guardó el envío diario."
    : "Se guardó el envío semanal.";
}
