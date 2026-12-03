"use server";
import { getTranslations } from "next-intl/server";
import { revalidateLocalized } from "@/lib/navigation/revalidate-localized";
import { requireAdmin } from "@/lib/auth/admin-session";
import { issueMcpToken, revokeMcpToken } from "@/lib/mcp/mcp-tokens";

export async function createCredential(form: FormData) {
  const owner = await requireAdmin();
  const label = String(form.get("label") ?? "").trim();
  if (!label || label.length > 80)
    return { error: (await getTranslations("adminErrors"))("credentialLabel") };
  const token = issueMcpToken(owner, label);
  await revalidateLocalized(["/admin/perfil"]);
  return { token };
}
export async function revokeCredential(id: string) {
  const owner = await requireAdmin();
  const revoked = revokeMcpToken(owner, id);
  await revalidateLocalized(["/admin/perfil"]);
  return revoked;
}
