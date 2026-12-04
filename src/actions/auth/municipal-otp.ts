"use server";

import { headers } from "next/headers";
import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { adminLanding } from "@/lib/auth/admin-landing";
import { requestMunicipalSignIn, signInWithMunicipalCode } from "@/services/auth/municipal-otp";

export async function requestMunicipalCode(_previous: { email: string; error: string }, form: FormData) {
  const result = requestMunicipalSignIn(form.get("email"), await headers());
  if (result.error) return { email: "", error: (await getTranslations("adminErrors"))(result.error) };
  return { email: result.email, error: "" };
}

export async function verifyMunicipalCode(_previous: string, form: FormData) {
  const accepted = await signInWithMunicipalCode({
    email: form.get("email"),
    code: form.get("code"),
  }, await headers());
  if (!accepted) return (await getTranslations("adminErrors"))("municipalCodeInvalid");
  return redirect({
    href: adminLanding(form.get("oferta"), form.get("postulacion")),
    locale: await getLocale(),
  });
}
