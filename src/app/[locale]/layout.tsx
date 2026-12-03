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
      <div
        id="contenido"
        className="motion-safe:[&>main]:animate-portal-enter motion-safe:[&_:is(a,button)]:transition-colors motion-safe:[&_:is(a,button)]:duration-150"
      >
        {children}
      </div>
      <Footer />
      <AssistantBubble />
    </NextIntlClientProvider>
  );
}
