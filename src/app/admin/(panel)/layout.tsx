import { getTranslations } from "next-intl/server";
import { Link } from "@/components/ui/Link";
import { AdminHelpBubble } from "@/components/AdminHelpBubble";
import { AdminToast } from "@/app/admin/AdminToast";
import { Suspense, type ReactNode } from "react";
import { requireAdmin } from "@/lib/admin-session";
import { PageTransition } from "@/components/ui/PageTransition";
import { AdminSidebar } from "./admin-sidebar";

export const dynamic = "force-dynamic";
export default async function PanelLayout({
  children,
}: {
  children: ReactNode;
}) {
  const username = await requireAdmin();
  const t = await getTranslations("nav");
  return (
    <div className="min-h-dvh bg-paper text-navy lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)] print:block print:bg-white">
      <Link
        navigation="native"
        href="#panel-contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-3 focus:z-50 focus:rounded focus:bg-white focus:p-3"
      >
        {t("skip")}
      </Link>
      <Suspense>
        <AdminToast />
      </Suspense>
      <AdminSidebar username={username} />
      <main id="panel-contenido" tabIndex={-1} className="min-w-0">
        <PageTransition className="mx-auto max-w-[90rem] px-4 pt-2 pb-12 sm:px-7 sm:pt-4 lg:px-[clamp(1.5rem,3vw,4rem)] lg:pt-5">
          {children}
        </PageTransition>
      </main>
      <AdminHelpBubble />
    </div>
  );
}
