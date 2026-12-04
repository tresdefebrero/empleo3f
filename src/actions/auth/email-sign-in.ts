"use server";

import { headers } from "next/headers";
import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { adminLanding } from "@/lib/auth/admin-landing";
import { municipalMailbox } from "@/schemas/auth/municipal-mailbox";
import { usernameSchema } from "@/schemas/auth/username";
import { requestEmailSignIn, signInWithEmailCode } from "@/services/auth/email-otp";
import type { SignInStep } from "@/types/auth/sign-in-step";

export async function beginSignIn(_previous: SignInStep, form: FormData): Promise<SignInStep> {
  const field = form.get("identifier");
  const identifier = typeof field === "string" ? field.trim() : "";
  if (usernameSchema.safeParse(identifier).success &&
      (!identifier.includes("@") || identifier === process.env.ADMIN_USERNAME)) {
    return { step: "password", username: identifier };
  }
  const result = requestEmailSignIn(identifier, await headers());
  if (result.error) {
    return { step: "identifier", error: (await getTranslations("adminErrors"))(result.error) };
  }
  return { step: "code", email: result.email, municipal: municipalMailbox.safeParse(result.email).success };
}

export async function verifyEmailCode(_previous: string, form: FormData) {
  const mode = await signInWithEmailCode({
    email: form.get("email"),
    code: form.get("code"),
  }, await headers());
  if (!mode) return (await getTranslations("adminErrors"))("municipalCodeInvalid");
  return redirect({
    href: mode === "viewer" ? "/admin/lectura" : adminLanding(form.get("oferta"), form.get("postulacion")),
    locale: await getLocale(),
  });
}
