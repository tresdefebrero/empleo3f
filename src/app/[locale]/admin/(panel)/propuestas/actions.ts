"use server";
import { getLocale } from "next-intl/server";
import { proposalReview } from "@/schemas/proposals/review-request";
import { auditMutation } from "@/services/audit/admin-audit";
import { withNotice } from "@/lib/admin/admin-notices";
import { requireAdmin } from "@/lib/auth/admin-session";
import { db } from "@/services/database/connection";
import { reviewProposal } from "@/services/proposals/proposals";
import { redirect } from "@/i18n/navigation";
import { revalidateLocalized } from "@/lib/navigation/revalidate-localized";

export async function decide(form: FormData) {
  const actor = await requireAdmin();
  const id = String(form.get("id") || "");
  const parsed = proposalReview.safeParse({
    decision: form.get("decision"),
    note: String(form.get("note") || ""),
  });
  if (!parsed.success)
    return redirect({
      href: withNotice("/admin/propuestas", "invalidProposal"),
      locale: await getLocale(),
    });
  const { decision, note } = parsed.data;
  const path = "/admin/propuestas/" + encodeURIComponent(id);
  let result;
  try {
    result = auditMutation(
      db(),
      actor,
      decision === "approved" ? "proposal.approve" : "proposal.reject",
      () => reviewProposal(id, decision, note),
    );
  } catch {
    return redirect({
      href: withNotice(path, "failedProposal"),
      locale: await getLocale(),
    });
  }
  await revalidateLocalized(["/admin", "/admin/propuestas", path]);
  const code =
    result === "conflict"
      ? "conflictProposal"
      : result === "unchanged"
        ? "unchangedProposal"
        : decision === "approved"
          ? "approved"
          : "rejected";
  return redirect({ href: withNotice(path, code), locale: await getLocale() });
}
