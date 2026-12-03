import { NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { AssistantBubble } from "@/components/AssistantBubble";
import { Header, Footer } from "@/components/Shell";
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (locale !== "es") notFound();
  setRequestLocale(locale);
  return (
    <NextIntlClientProvider>
      <Header />
      <div id="contenido">{children}</div>
      <Footer />
      <AssistantBubble />
    </NextIntlClientProvider>
  );
}
