import { getTranslations } from "next-intl/server";
import { Link } from "@/components/ui/Link";
import { AdminHelpBubble } from "./AdminHelpBubble";
import { ActionNotices } from "./ActionNotices";
import { Suspense, type ReactNode } from "react";
import { Paragraph } from "@/components/ui/Typography";
import { Eye } from "@/assets/icons";
import { requirePanelAccess } from "@/lib/auth/admin-session";
import { AdminSidebar } from "./admin-sidebar";

export const dynamic = "force-dynamic";
export default async function PanelLayout({
  children,
}: {
  children: ReactNode;
}) {
  const access = await requirePanelAccess();
  const viewer = access.mode === "viewer";
  const notice = await getTranslations("viewerPanel");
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
      {!viewer && <Suspense><ActionNotices /></Suspense>}
      <AdminSidebar username={access.mode === "admin" ? access.admin.username : access.email} />
      <main id="panel-contenido" tabIndex={-1} className="min-w-0">
        <div className="mx-auto max-w-[90rem] px-4 pt-2 pb-12 sm:px-7 sm:pt-4 lg:px-[clamp(1.5rem,3vw,4rem)] lg:pt-5">
          {viewer && (
            <Paragraph variant="small" role="note" className="mb-5 flex items-start gap-3 rounded-lg border border-line bg-mint p-4">
              <Eye size={19} aria-hidden className="shrink-0" />
              <span><strong>{notice("title")}.</strong> {notice("intro")}</span>
            </Paragraph>
          )}
          {children}
        </div>
      </main>
      <AdminHelpBubble />
    </div>
  );
}
