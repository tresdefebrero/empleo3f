"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  adminCookie,
  login,
  revokeSession,
  sessionSeconds,
} from "@/lib/admin-auth";
import { requireAdmin } from "@/lib/admin-session";
import { deleteJob, saveJob } from "@/lib/db";
import { jobSchema } from "@/lib/job-model";

export async function signIn(_previous: string, form: FormData) {
  const token = login(
    String(form.get("username") || ""),
    String(form.get("password") || ""),
  );
  if (!token)
    return "No se pudo iniciar sesión. Revisá las credenciales o intentá más tarde.";
  (await cookies()).set(adminCookie, token, {
    httpOnly: true,
    sameSite: "strict",
    path: "/",
    maxAge: sessionSeconds,
    secure: process.env.NODE_ENV === "production",
  });
  redirect("/admin");
}
export async function signOut() {
  const jar = await cookies();
  revokeSession(jar.get(adminCookie)?.value);
  jar.delete(adminCookie);
  redirect("/admin/login");
}
export async function writeJob(_prev: string, form: FormData) {
  await requireAdmin();
  let fields;
  try {
    fields = JSON.parse(String(form.get("fields") || "[]"));
  } catch {
    return "El formato de los campos es inválido.";
  }
  const parsed = jobSchema.safeParse({ ...Object.fromEntries(form), fields });
  if (!parsed.success)
    return (
      "Revisá los datos. " + parsed.error.issues.map((i) => i.message).join(" ")
    );
  let id;
  try {
    id = saveJob(
      String(form.get("id") || "") || undefined,
      parsed.data,
      Number(form.get("revision")),
    );
  } catch (error) {
    if (error instanceof Error && error.message.includes("Recargá"))
      return error.message;
    throw error;
  }
  revalidatePath("/");
  revalidatePath("/ofertas");
  revalidatePath("/ofertas/" + id);
  revalidatePath("/admin/ofertas");
  redirect("/admin/ofertas/" + id + "?guardada=1");
}
export async function removeJob(form: FormData) {
  await requireAdmin();
  if (form.get("confirmar") !== "si") return;
  const id = String(form.get("id") || "");
  deleteJob(id, Number(form.get("revision")));
  revalidatePath("/");
  revalidatePath("/ofertas");
  revalidatePath("/ofertas/" + id);
  revalidatePath("/admin/ofertas");
  redirect("/admin/ofertas");
}
