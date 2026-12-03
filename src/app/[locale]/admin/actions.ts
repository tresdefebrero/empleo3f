"use server";
import { auditMutation } from "@/lib/admin-audit";
import { type actionNotices } from "@/constants/admin/notices";
import { adminCookie, sessionSeconds } from "@/constants/admin/session";
import { withNotice } from "@/lib/admin-notices";
import { adminLanding } from "@/lib/admin-landing";
import { cookies, headers } from "next/headers";
import { sessionContext } from "@/lib/admin-session-inventory";
import { redirect } from "@/i18n/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { revalidateLocalized } from "@/lib/revalidate-localized";
import { OfferMutationError } from "@/lib/offer-mutation-error";
import type { ZodIssue } from "zod";
import { login, revokeSession } from "@/lib/admin-auth";
import { requireAdmin } from "@/lib/admin-session";
import { validateOfferDetails } from "@/lib/offer-details";
import {
  db,
  deleteJob,
  getAdminJobDetails,
  saveJobWithResult,
  setJobPublication,
} from "@/lib/db";
import { jobSchema } from "@/lib/job-model";

export async function signIn(_previous: string, form: FormData) {
  const token = login(
    String(form.get("username") || ""),
    String(form.get("password") || ""),
    Date.now(),
    sessionContext(await headers()),
  );
  if (!token) return (await getTranslations("adminErrors"))("loginFailed");
  (await cookies()).set(adminCookie, token, {
    httpOnly: true,
    sameSite: "strict",
    path: "/",
    maxAge: sessionSeconds,
    secure: process.env.NODE_ENV === "production",
  });
  return redirect({
    href: adminLanding(form.get("oferta"), form.get("postulacion")),
    locale: await getLocale(),
  });
}
export async function signOut() {
  const jar = await cookies();
  revokeSession(jar.get(adminCookie)?.value);
  jar.delete(adminCookie);
  return redirect({ href: "/admin/login", locale: await getLocale() });
}
async function refreshOffers(id: string) {
  const key = encodeURIComponent(id);
  await revalidateLocalized([
    "/",
    "/ofertas",
    "/ofertas/" + key,
    "/ofertas/" + key + "/postular",
    "/admin",
    "/admin/ofertas",
    "/admin/ofertas/archivo",
    "/admin/ofertas/" + key,
    "/admin/postulaciones",
  ]);
}

type Errors = Awaited<ReturnType<typeof getTranslations<"adminErrors">>>;

function offerError(t: Errors, error: unknown) {
  return t(
    error instanceof OfferMutationError ? error.code : "offerChangeFailed",
  );
}

function validationMessage(t: Errors, issue: ZodIssue) {
  if (issue.code === "custom") {
    const key = issue.params?.translationKey;
    if (
      key === "missingOptions" ||
      key === "uniqueOptions" ||
      key === "invalidSourceUrl" ||
      key === "singleCv"
    )
      return t(key);
  }
  const [first, , nested] = issue.path;
  const key =
    first === "fields" && (nested === "label" || nested === "options")
      ? nested
      : first;
  const fields = [
    "title",
    "description",
    "location",
    "source",
    "sourceUrl",
    "status",
    "fields",
    "publication",
    "label",
    "options",
  ] as const;
  const field = t(`fields.${fields.find((name) => name === key) ?? "data"}`);
  if (issue.code === "too_small" && typeof issue.minimum === "number") {
    if (issue.origin === "string" && issue.minimum === 1)
      return t("requiredField", { field });
    return t(issue.origin === "array" ? "tooFewItems" : "tooShort", {
      field,
      count: issue.minimum,
    });
  }
  if (issue.code === "too_big" && typeof issue.maximum === "number")
    return t(issue.origin === "array" ? "tooManyItems" : "tooLong", {
      field,
      count: issue.maximum,
    });
  return t("invalidField", { field });
}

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
          parsed.error.issues.map((issue) => validationMessage(t, issue)),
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
    return offerError(t, error);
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
  await refreshOffers(saved.id);
  return redirect({
    href: withNotice("/admin/ofertas/" + encodeURIComponent(saved.id), code),
    locale: await getLocale(),
  });
}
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
    return offerError(t, error);
  }
  await refreshOffers(id);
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
    return offerError(t, error);
  }
  await refreshOffers(id);
  return redirect({
    href: withNotice("/admin/ofertas", "deleted"),
    locale: await getLocale(),
  });
}
