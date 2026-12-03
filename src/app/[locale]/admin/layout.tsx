import { NextIntlClientProvider } from "next-intl";
import { ToastProvider } from "@/providers/feedback/ToastProvider";
import { getTranslations } from "next-intl/server";
import type { WithChildren } from "@/types/ui/layout";
export async function generateMetadata() {
  const t = await getTranslations("adminNavigation");
  return { title: t("pageTitle"), robots: { index: false, follow: false } };
}

export default function AdminLayout({ children }: WithChildren) {
  return (
    <NextIntlClientProvider>
      <ToastProvider>{children}</ToastProvider>
    </NextIntlClientProvider>
  );
}
