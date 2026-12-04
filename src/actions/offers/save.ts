"use server";

import { db } from "@/database/connection";
import { redirect } from "@/i18n/navigation";
import { withNotice } from "@/lib/admin/admin-notices";
import { requireAdmin } from "@/lib/auth/admin-session";
import { revalidateOfferViews } from "@/lib/cache/revalidate-offers";
import { auditMutation } from "@/services/audit/admin-audit";
import { getLocale, getTranslations } from "next-intl/server";
import type { actionNotices } from "@/constants/admin/notices";
import { offerMutationMessage, offerValidationMessage } from "@/lib/offers/admin-feedback";
import { validateOfferDetails } from "@/services/offers/editor-details";
import { jobSchema } from "@/schemas/offers/input";
import { getAdminJobDetails } from "@/services/offers/queries";
import { saveJobWithResult } from "@/services/offers/writes";

export async function writeJob(_prev: string, form: FormData) {
  const actor = await requireAdmin();
  const t = await getTranslations("adminErrors");
  let fields;
  try {
    fields = JSON.parse(String(form.get("fields") || "[]"));
  } catch {
    return t("invalidFields");
  }
  const target = form.get("publication");
  if (target !== null && target !== "published" && target !== "draft")
    return t("publicationChoice");
  const existingId = String(form.get("id") || "") || undefined;
  const details =
    form.get("detailsFormat") === "sections"
      ? validateOfferDetails(
          form,
          existingId ? getAdminJobDetails(existingId)?.job : undefined,
        )
      : undefined;
  if (details && "error" in details) return t(details.error);
  const parsed = jobSchema.safeParse({
    ...Object.fromEntries(form),
    ...details,
    fields,
  });
  if (!parsed.success)
    return t("reviewData", {
      details: [
        ...new Set(
          parsed.error.issues.map((issue) => offerValidationMessage(t, issue)),
        ),
      ].join(" "),
    });
  let saved;
  try {
    saved = auditMutation(
      db(),
      actor,
      existingId ? "job.update" : "job.create",
      () =>
        saveJobWithResult(
          existingId,
          {
            ...parsed.data,
            publication: target || (existingId ? undefined : "draft"),
          },
          Number(form.get("revision")),
        ),
    );
  } catch (error) {
    return offerMutationMessage(t, error);
  }
  const code: keyof typeof actionNotices = !saved.changed
    ? "unchangedOffer"
    : !existingId
      ? target === "published"
        ? "createdPublished"
        : "createdDraft"
      : target && target !== saved.previousPublication
        ? target === "published"
          ? "published"
          : "unpublished"
        : "updated";
  await revalidateOfferViews(saved.id);
  return redirect({
    href: withNotice("/admin/ofertas/" + encodeURIComponent(saved.id), code),
    locale: await getLocale(),
  });
}
