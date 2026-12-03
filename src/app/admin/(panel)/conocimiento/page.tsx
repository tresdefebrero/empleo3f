import { getTranslations } from "next-intl/server";
import { AdminKnowledge } from "./knowledge";

export async function generateMetadata() {
  const t = await getTranslations("adminKnowledge");
  return { title: t("pageTitle", { title: t("title") }) };
}

export default function Page() {
  return <AdminKnowledge />;
}
