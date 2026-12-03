"use server";
import { getTranslations } from "next-intl/server";
import { revalidateLocalized } from "@/lib/navigation/revalidate-localized";
import { requireAdminIdentity } from "@/lib/auth/admin-session";
import {
  issueAdminMcpToken,
  issueMcpToken,
  revokeMcpToken,
} from "@/services/mcp/credentials";
import { credentialForm } from "@/schemas/mcp/credential-form";
import { credentialId } from "@/schemas/mcp/credential-id";

export async function createCredential(form: FormData) {
  const owner = await requireAdminIdentity();
  const input = credentialForm.safeParse({
    label: form.get("label"),
    scope: form.get("scope") ?? undefined,
  });
  if (!input.success) {
    const t = await getTranslations("adminErrors");
    return {
      error: t(
        input.error.issues[0]?.path[0] === "scope"
          ? "credentialScope"
          : "credentialLabel",
      ),
    };
  }
  const { label, scope } = input.data;
  const token =
    scope === "admin"
      ? issueAdminMcpToken(owner, label)
      : issueMcpToken(owner.username, label);
  await revalidateLocalized(["/admin/perfil"]);
  return { token };
}

export async function revokeCredential(id: string) {
  const owner = await requireAdminIdentity();
  const parsed = credentialId.safeParse(id);
  if (!parsed.success) return false;
  const revoked = revokeMcpToken(owner.username, parsed.data);
  await revalidateLocalized(["/admin/perfil"]);
  return revoked;
}
