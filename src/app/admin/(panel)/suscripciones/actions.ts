"use server";
import { auditMutation } from "@/lib/admin-audit";

import type { AdminNotice } from "@/lib/admin-notices";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-session";
import { db } from "@/lib/db";
import { setupMail, setNewsletterFrequency } from "@/services/subscriptions";

export async function saveFrequency(
  _previous: AdminNotice | null,
  formData: FormData,
): Promise<AdminNotice> {
  const actor = await requireAdmin();
  const frequency = formData.get("frequency");
  if (frequency !== "daily" && frequency !== "weekly")
    return { tone: "error", message: "Elegí una frecuencia de envío." };
  setupMail(db());
  let changed;
  try {
    changed = auditMutation(db(), actor, "newsletter.frequency", () =>
      setNewsletterFrequency(db(), frequency),
    );
  } catch {
    return {
      tone: "error",
      message:
        "No se pudo confirmar la frecuencia. Actualizá la página para ver la configuración.",
    };
  }
  revalidatePath("/admin/suscripciones");
  const schedule = frequency === "daily" ? "diaria" : "semanal";
  return changed
    ? {
        tone: "success",
        message: "Se guardó la frecuencia " + schedule + " de las alertas.",
      }
    : {
        tone: "info",
        message: "La frecuencia de las alertas ya era " + schedule + ".",
      };
}
