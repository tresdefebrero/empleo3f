"use server";

import { db } from "@/database/connection";
import { redirect } from "@/i18n/navigation";
import { withNotice } from "@/lib/admin/admin-notices";
import { requireAdmin } from "@/lib/auth/admin-session";
import { revalidateOfferViews } from "@/lib/cache/revalidate-offers";
import { auditMutation } from "@/services/audit/admin-audit";
import { getLocale, getTranslations } from "next-intl/server";
import { offerMutationMessage } from "@/lib/offers/admin-feedback";
import { getAdminJobDetails } from "@/services/offers/queries";
import { setJobPublication } from "@/services/offers/writes";

export async function changePublication(_prev: string, form: FormData) {
  const actor = await requireAdmin();
  const t = await getTranslations("adminErrors");
  const id = String(form.get("id") || "");
  const revision = Number(form.get("revision"));
  const target = form.get("publication");
  if (
    !id ||
    !Number.isSafeInteger(revision) ||
    revision < 1 ||
    (target !== "published" && target !== "draft" && target !== "archived")
  )
    return t("invalidOfferChange");
  let result;
  try {
    result = auditMutation(
      db(),
      actor,
      target === "archived"
        ? "job.archive"
        : target === "published"
          ? "job.publish"
          : getAdminJobDetails(id)?.publication === "archived"
            ? "job.restore"
            : "job.unpublish",
      () => setJobPublication(id, target, revision),
    );
  } catch (error) {
    return offerMutationMessage(t, error);
  }
  await revalidateOfferViews(id);
  const path =
    target === "archived"
      ? "/admin/ofertas/archivo"
      : "/admin/ofertas/" + encodeURIComponent(id);
  const code =
    result === "unchanged"
      ? "unchangedOffer"
      : target === "archived"
        ? "archived"
        : form.get("from") === "archive"
          ? "restored"
          : target === "published"
            ? "published"
            : "unpublished";
  return redirect({ href: withNotice(path, code), locale: await getLocale() });
}
