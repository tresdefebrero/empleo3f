"use server";
import { adminLanding } from "@/lib/admin-landing";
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
import { validateOfferDetails } from "@/lib/offer-details";
import {
  deleteJob,
  getAdminJobDetails,
  saveJob,
  setJobPublication,
} from "@/lib/db";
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
  redirect(adminLanding(form.get("oferta"), form.get("postulacion")));
}
export async function signOut() {
  const jar = await cookies();
  revokeSession(jar.get(adminCookie)?.value);
  jar.delete(adminCookie);
  redirect("/admin/login");
}
function refreshOffers(id: string) {
  for (const path of [
    "/",
    "/ofertas",
    "/ofertas/" + encodeURIComponent(id),
    "/ofertas/" + encodeURIComponent(id) + "/postular",
    "/admin",
    "/admin/ofertas",
    "/admin/ofertas/archivo",
    "/admin/ofertas/" + encodeURIComponent(id),
    "/admin/postulaciones",
  ])
    revalidatePath(path);
}
function staleMessage(error: unknown) {
  if (
    error instanceof Error &&
    (error.message.startsWith("Restaurá la oferta") ||
      error.message.startsWith("La oferta está archivada"))
  )
    return error.message;
  if (
    error instanceof Error &&
    /recarg|cambi[oó]|revisi[oó]n|actualiz|archivad|transici[oó]n/i.test(
      error.message,
    )
  )
    return "La oferta cambió desde que abriste esta página. Recargala para ver la última versión y volver a intentarlo.";
}
export async function writeJob(_prev: string, form: FormData) {
  await requireAdmin();
  let fields;
  try {
    fields = JSON.parse(String(form.get("fields") || "[]"));
  } catch {
    return "El formato de los campos es inválido.";
  }
  const target = form.get("publication");
  if (target !== null && target !== "published" && target !== "draft")
    return "Elegí si querés guardar un borrador o publicar la oferta.";
  const existingId = String(form.get("id") || "") || undefined;
  const details =
    form.get("detailsFormat") === "sections"
      ? validateOfferDetails(
          form,
          existingId ? getAdminJobDetails(existingId)?.job : undefined,
        )
      : undefined;
  if (details && "error" in details) return details.error;
  const parsed = jobSchema.safeParse({
    ...Object.fromEntries(form),
    ...details,
    fields,
  });
  if (!parsed.success)
    return (
      "Revisá los datos. " + parsed.error.issues.map((i) => i.message).join(" ")
    );
  let id;
  try {
    id = saveJob(
      existingId,
      {
        ...parsed.data,
        publication: target || (existingId ? undefined : "draft"),
      },
      Number(form.get("revision")),
    );
  } catch (error) {
    const message = staleMessage(error);
    if (message) return message;
    throw error;
  }
  refreshOffers(id);
  redirect("/admin/ofertas/" + encodeURIComponent(id) + "?guardada=1");
}
export async function changePublication(_prev: string, form: FormData) {
  await requireAdmin();
  const id = String(form.get("id") || "");
  const revision = Number(form.get("revision"));
  const target = form.get("publication");
  if (
    !id ||
    !Number.isSafeInteger(revision) ||
    revision < 1 ||
    (target !== "published" && target !== "draft" && target !== "archived")
  )
    return "No se pudo identificar la oferta o el cambio solicitado.";
  try {
    setJobPublication(id, target, revision);
  } catch (error) {
    const message = staleMessage(error);
    if (message) return message;
    throw error;
  }
  refreshOffers(id);
  if (target === "archived")
    redirect("/admin/ofertas/archivo?accion=archivada");
  if (form.get("from") === "archive")
    redirect("/admin/ofertas/" + encodeURIComponent(id) + "?accion=restaurada");
  redirect(
    "/admin/ofertas/" +
      encodeURIComponent(id) +
      "?accion=" +
      (target === "published" ? "publicada" : "retirada"),
  );
}
export async function removeJob(_prev: string, form: FormData) {
  await requireAdmin();
  if (form.get("confirmar") !== "si")
    return "Confirmá la eliminación para continuar.";
  const id = String(form.get("id") || "");
  try {
    deleteJob(id, Number(form.get("revision")));
  } catch (error) {
    const message = staleMessage(error);
    if (message) return message;
    throw error;
  }
  refreshOffers(id);
  redirect("/admin/ofertas?accion=eliminada");
}
