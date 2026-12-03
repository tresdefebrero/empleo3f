"use server";
import { requireAdmin } from "@/lib/admin-session";
import { reviewProposal } from "@/lib/proposals";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function decide(form: FormData) {
  await requireAdmin();
  const id = String(form.get("id") || ""),
    decision = form.get("decision"),
    note = String(form.get("note") || "").trim();
  if (
    (decision !== "approved" && decision !== "rejected") ||
    note.length > 2000
  )
    redirect("/admin/propuestas");
  const path = "/admin/propuestas/" + encodeURIComponent(id);
  const result = reviewProposal(id, decision, note);
  revalidatePath("/admin");
  revalidatePath("/admin/propuestas");
  revalidatePath(path);
  redirect(
    path + "?resultado=" + (result === "conflict" ? "revisada" : "guardada"),
  );
}
