import { getTranslations } from "next-intl/server";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
export async function generateMetadata() {
  const t = await getTranslations("adminNavigation");
  return { title: t("pageTitle"), robots: { index: false, follow: false } };
}
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <NextIntlClientProvider>{children}</NextIntlClientProvider>;
}
