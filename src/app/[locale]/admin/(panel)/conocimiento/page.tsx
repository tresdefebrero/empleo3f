import { KnowledgeProvider } from "@/providers/admin/KnowledgeProvider";
import { getTranslations } from "next-intl/server";
import { requirePanelAccess } from "@/lib/auth/admin-session";
import { AdminKnowledge } from "./knowledge";

export async function generateMetadata() {
  const t = await getTranslations("adminKnowledge");
  return { title: t("pageTitle", { title: t("title") }) };
}

export default async function Page() {
  await requirePanelAccess();
  return (
    <KnowledgeProvider>
      <AdminKnowledge />
    </KnowledgeProvider>
  );
}
