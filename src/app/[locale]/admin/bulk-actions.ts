"use server";
import { auditMutation } from "@/services/audit/admin-audit";

import { revalidatePublicOffers } from "@/lib/offers/revalidate-public-offers";
import { getTranslations } from "next-intl/server";
import { revalidateLocalized } from "@/lib/navigation/revalidate-localized";
import { requireAdmin } from "@/lib/auth/admin-session";
import { applyAdminBatch, type BatchResult } from "@/lib/admin/admin-bulk";
import type { BatchEntry } from "@/schemas/admin/batch-entry";
import { db } from "@/services/database/connection";

export async function bulkAdminAction(
  kind: "offers" | "proposals",
  action: string,
  entries: BatchEntry[],
): Promise<Omit<BatchResult, "error"> & { error?: string }> {
  const actor = await requireAdmin();
  const result = auditMutation(
    db(),
    actor,
    "batch." + kind + "." + action,
    () => applyAdminBatch(db(), { kind, action, entries }),
  );
  if (result.error) {
    const t = await getTranslations("adminErrors");
    return { ...result, error: t(result.error) };
  }
  if (!result.changed) return result;

  if (kind === "offers") {
    revalidatePublicOffers();
    await revalidateLocalized([
      "/admin",
      "/",
      "/admin/ofertas",
      "/admin/ofertas/archivo",
      "/admin/postulaciones",
      "/admin/ofertas/[id]",
      "/ofertas/[id]",
      "/ofertas/[id]/postular",
    ]);
  } else {
    await revalidateLocalized([
      "/admin",
      "/admin/propuestas",
      "/admin/propuestas/[id]",
    ]);
  }
  return result;
}
