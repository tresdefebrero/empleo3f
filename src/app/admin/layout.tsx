import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
export const metadata = {
  title: "Administración | Portal de empleo",
  robots: { index: false, follow: false },
};
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <NextIntlClientProvider>{children}</NextIntlClientProvider>;
}
