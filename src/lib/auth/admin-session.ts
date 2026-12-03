import { getLocale } from "next-intl/server";
import { headers } from "next/headers";
import { redirect } from "@/i18n/navigation";
import { adminAccess } from "@/services/auth/admin-access";

export async function requireAdminIdentity() {
  const { admin } = await adminAccess(await headers());
  if (!admin)
    return redirect({ href: "/admin/login", locale: await getLocale() });
  return admin;
}

export async function authenticated() {
  return !!(await adminAccess(await headers())).admin;
}

export async function requireAdmin() {
  return (await requireAdminIdentity()).username;
}
