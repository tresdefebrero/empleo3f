"use server";
import { auditMutation } from "@/lib/admin-audit";

import { revalidatePath } from "next/cache";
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
): Promise<BatchResult> {
  const actor = await requireAdmin();
  const result = auditMutation(
    db(),
    actor,
    "batch." + kind + "." + action,
    () => applyAdminBatch(db(), { kind, action, entries }),
  );
  if (!result.changed) return result;

  revalidatePath("/admin");
  if (kind === "offers") {
    for (const path of [
      "/",
      "/ofertas",
      "/admin/ofertas",
      "/admin/ofertas/archivo",
      "/admin/postulaciones",
      "/sitemap.xml",
    ])
      revalidatePath(path);
    revalidatePath("/admin/ofertas/[id]", "page");
    revalidatePath("/[locale]/ofertas/[id]", "page");
    revalidatePath("/[locale]/ofertas/[id]/postular", "page");
  } else {
    revalidatePath("/admin/propuestas");
    revalidatePath("/admin/propuestas/[id]", "page");
  }
  return result;
}
