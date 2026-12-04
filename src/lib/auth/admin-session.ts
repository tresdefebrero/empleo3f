import { getLocale } from "next-intl/server";
import { headers } from "next/headers";
import { redirect } from "@/i18n/navigation";
import { portalAccess } from "@/services/auth/admin-access";

export async function requirePanelAccess() {
  const access = await portalAccess(await headers());
  if (access.status === 200) return access;
  return redirect({ href: "/admin/login", locale: await getLocale() });
}

export async function requireAdminIdentity() {
  const access = await portalAccess(await headers());
  if (access.status === 200 && access.mode === "admin") return access.admin;
  return redirect({
    href: access.status === 200 ? "/admin" : "/admin/login",
    locale: await getLocale(),
  });
}

export async function requireAdmin() {
  return (await requireAdminIdentity()).username;
}
