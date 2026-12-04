"use server";

import { db } from "@/database/connection";
import { redirect } from "@/i18n/navigation";
import { withNotice } from "@/lib/admin/admin-notices";
import { requireAdmin } from "@/lib/auth/admin-session";
import { revalidateOfferViews } from "@/lib/cache/revalidate-offers";
import { auditMutation } from "@/services/audit/admin-audit";
import { getLocale, getTranslations } from "next-intl/server";
import { offerMutationMessage } from "@/lib/offers/admin-feedback";
import { deleteJob } from "@/services/offers/writes";

export async function removeJob(_prev: string, form: FormData) {
  const actor = await requireAdmin();
  const t = await getTranslations("adminErrors");
  if (form.get("confirmar") !== "si") return t("confirmDeletion");
  const id = String(form.get("id") || "");
  try {
    auditMutation(db(), actor, "job.delete", () =>
      deleteJob(id, Number(form.get("revision"))),
    );
  } catch (error) {
    return offerMutationMessage(t, error);
  }
  await revalidateOfferViews(id);
  return redirect({
    href: withNotice("/admin/ofertas", "deleted"),
    locale: await getLocale(),
  });
}
