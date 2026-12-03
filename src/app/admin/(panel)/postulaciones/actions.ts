"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-session";
import { markApplicationReviewed } from "@/lib/db";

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
  await requireAdmin();
  markApplicationReviewed(id);
  revalidatePath("/admin");
  revalidatePath("/admin/postulaciones");
  const params = new URLSearchParams(filters);
  redirect("/admin/postulaciones?" + params.toString());
}
