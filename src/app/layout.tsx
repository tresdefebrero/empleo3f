import { Link } from "@/components/ui/Link";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { headers } from "next/headers";
import { PageContainer } from "@/components/ui/PageContainer";
import { allowsIndexing, publicOrigin } from "@/lib/seo/seo";
import localFont from "next/font/local";
import "./globals.css";

const montserrat = localFont({
  src: "../../node_modules/@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--portal-montserrat",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations({
    locale: routing.defaultLocale,
    namespace: "seo",
  });
  return {
    metadataBase: new URL(publicOrigin),
    title: {
      default: t("defaultTitle"),
      template: t("titleTemplate", { title: "%s" }),
    },
    description: t("defaultDescription"),
    robots: { index: false, follow: false },
  };
}
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const showDemoNotice = !allowsIndexing(
    publicOrigin,
    (await headers()).get("host"),
  );
  const seo = await getTranslations({
    locale: routing.defaultLocale,
    namespace: "seo",
  });
  const t = await getTranslations({
    locale: routing.defaultLocale,
    namespace: "demo",
  });
  return (
    <html
      lang={seo("languageTag")}
      className={montserrat.variable + " motion-safe:scroll-smooth"}
    >
      <body className="bg-paper font-sans leading-normal text-ink antialiased">
        {showDemoNotice && (
          <aside
            aria-label={t("label")}
            className="border-b border-amber-300 bg-amber-50 py-2.5 text-sm leading-relaxed text-amber-950"
          >
            <PageContainer as="p">
              <strong>{t("title")}</strong> {t("description")}{" "}
              <Link
                navigation="native"
                href="https://github.com/tresdefebrero/empleo3f"
                className="font-semibold underline underline-offset-2 focus-visible:outline-2"
              >
                {t("source")}
              </Link>
            </PageContainer>
          </aside>
        )}
        {children}
      </body>
    </html>
  );
}
