import type { Metadata } from "next";
import { headers } from "next/headers";
import { PageContainer } from "@/components/ui/PageContainer";
import { allowsIndexing, publicOrigin } from "@/lib/seo";
import localFont from "next/font/local";
import "./globals.css";

const montserrat = localFont({
  src: "../../node_modules/@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--portal-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(publicOrigin),
  title: {
    default: "Empleo 3F | Ofertas de trabajo en Tres de Febrero",
    template: "%s | Empleo 3F",
  },
  description:
    "Buscá ofertas de empleo por puesto y localidad en Tres de Febrero.",
  robots: { index: false, follow: false },
};
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const showDemoNotice = !allowsIndexing(publicOrigin, (await headers()).get("host"));
  return (
    <html
      lang="es-AR"
      className={montserrat.variable + " motion-safe:scroll-smooth"}
    >
      <body className="bg-paper font-sans leading-normal text-ink antialiased">
        {showDemoNotice && (
          <aside aria-label="Aviso de demostración" className="border-b border-amber-300 bg-amber-50 py-2.5 text-sm leading-relaxed text-amber-950">
            <PageContainer as="p">
              <strong>Portal de demostración.</strong> Toda la información de este sitio se muestra con fines de demostración. Usá datos ficticios y evitá cargar información sensible o un CV real.{" "}
              <a href="https://github.com/tresdefebrero/empleo3f" className="font-semibold underline underline-offset-2 focus-visible:outline-2">Ver el código abierto en GitHub</a>
            </PageContainer>
          </aside>
        )}
        {children}
      </body>
    </html>
  );
}
