"use server";
import { auditMutation } from "@/lib/admin-audit";

import { withNotice } from "@/lib/admin-notices";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-session";
import { db, markApplicationReviewed } from "@/lib/db";

export async function markReviewed(
  id: string,
  filters: {
    q: string;
    oferta: string;
    estado: string;
    pagina: string;
    orden?: string;
    dir?: string;
  },
) {
  const actor = await requireAdmin();
  const params = new URLSearchParams(filters);
  let changed;
  try {
    changed = auditMutation(db(), actor, "application.review", () =>
      markApplicationReviewed(id),
    );
  } catch {
    redirect(
      withNotice("/admin/postulaciones?" + params.toString(), "failedReview"),
    );
  }
  revalidatePath("/admin");
  revalidatePath("/admin/postulaciones");
  redirect(
    withNotice(
      "/admin/postulaciones?" + params.toString(),
      changed ? "reviewed" : "unchangedReview",
    ),
  );
}
