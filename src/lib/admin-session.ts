import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminCookie, isSessionValid } from "./admin-auth";
export async function authenticated() {
  return isSessionValid((await cookies()).get(adminCookie)?.value);
}
export async function requireAdmin() {
  if (!(await authenticated())) redirect("/admin/login");
}
