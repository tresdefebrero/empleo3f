import type { Metadata } from "next";
import { publicOrigin } from "@/lib/seo";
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
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="es-AR"
      className={montserrat.variable + " motion-safe:scroll-smooth"}
    >
      <body className="bg-paper font-sans leading-normal text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
