"use server";

import { adminLanding } from "@/lib/auth/admin-landing";
import { headers } from "next/headers";
import { redirect } from "@/i18n/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { signInWithPassword, signOutBrowser } from "@/services/auth/login";
import { loginSchema } from "@/schemas/auth/login";

export async function signIn(_previous: string, form: FormData) {
  const input = loginSchema.safeParse({
    username: form.get("username"),
    password: form.get("password"),
  });
  if (
    !input.success ||
    !(await signInWithPassword(input.data, await headers()))
  )
    return (await getTranslations("adminErrors"))("loginFailed");
  return redirect({
    href: adminLanding(form.get("oferta"), form.get("postulacion")),
    locale: await getLocale(),
  });
}
export async function signOut() {
  await signOutBrowser(await headers());
  return redirect({ href: "/admin/login", locale: await getLocale() });
}
