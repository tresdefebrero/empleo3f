"use server";
import { auditMutation } from "@/lib/admin-audit";

import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { revalidateLocalized } from "@/lib/revalidate-localized";
import { requireAdmin } from "@/lib/admin-session";
import {
  applyAdminBatch,
  type BatchEntry,
  type BatchResult,
} from "@/lib/admin-bulk";
import { db } from "@/lib/db";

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
    await revalidateLocalized([
      "/admin",
      "/",
      "/ofertas",
      "/admin/ofertas",
      "/admin/ofertas/archivo",
      "/admin/postulaciones",
      "/admin/ofertas/[id]",
      "/ofertas/[id]",
      "/ofertas/[id]/postular",
    ]);
    revalidatePath("/sitemap.xml");
  } else {
    await revalidateLocalized([
      "/admin",
      "/admin/propuestas",
      "/admin/propuestas/[id]",
    ]);
  }
  return result;
}
