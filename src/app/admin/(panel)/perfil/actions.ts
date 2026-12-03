"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-session";
import { issueMcpToken, revokeMcpToken } from "@/lib/mcp-tokens";

export async function createCredential(form: FormData) {
  const owner = await requireAdmin();
  const label = String(form.get("label") ?? "").trim();
  if (!label || label.length > 80)
    return { error: "Escribí un nombre de hasta 80 caracteres." };
  const token = issueMcpToken(owner, label);
  revalidatePath("/admin/perfil");
  return { token };
}
export async function revokeCredential(id: string) {
  const owner = await requireAdmin();
  const revoked = revokeMcpToken(owner, id);
  revalidatePath("/admin/perfil");
  return revoked;
}
