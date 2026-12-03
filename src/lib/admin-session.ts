import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminCookie } from "@/constants/admin/session";
import { authenticatedAdmin } from "./admin-auth";

export async function authenticatedUsername() {
  return authenticatedAdmin((await cookies()).get(adminCookie)?.value);
}
export async function authenticated() {
  return !!(await authenticatedUsername());
}
export async function requireAdmin() {
  const actor = await authenticatedUsername();
  if (!actor) redirect("/admin/login");
  return actor;
}
