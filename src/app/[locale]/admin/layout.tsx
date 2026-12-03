import { NextIntlClientProvider } from "next-intl";
import { ToastProvider } from "@/components/ui/Toast";
import { getTranslations } from "next-intl/server";
export async function generateMetadata() {
  const t = await getTranslations("adminNavigation");
  return { title: t("pageTitle"), robots: { index: false, follow: false } };
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <NextIntlClientProvider>
      <ToastProvider>{children}</ToastProvider>
    </NextIntlClientProvider>
  );
}
