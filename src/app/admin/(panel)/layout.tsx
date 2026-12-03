import { AdminToast } from "@/app/admin/AdminToast";
import { Suspense, type ReactNode } from "react";
import { requireAdmin } from "@/lib/admin-session";
import { AdminNavigationAudit } from "../AdminNavigationAudit";
import { AdminSidebar } from "./admin-sidebar";

export const dynamic = "force-dynamic";
export default async function PanelLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireAdmin();
  return (
    <div className="min-h-dvh bg-paper text-navy lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)] print:block print:bg-white">
      <a
        href="#panel-contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-3 focus:z-50 focus:rounded focus:bg-white focus:p-3"
      >
        Saltar al contenido
      </a>
      <Suspense>
        <AdminToast />
      </Suspense>
      <AdminNavigationAudit />
      <AdminSidebar username={process.env.ADMIN_USERNAME || "Administrador"} />
      <main id="panel-contenido" tabIndex={-1} className="min-w-0">
        <div className="mx-auto max-w-[90rem] px-4 pt-2 pb-12 sm:px-7 sm:pt-4 lg:px-[clamp(1.5rem,3vw,4rem)] lg:pt-5">
          {children}
        </div>
      </main>
    </div>
  );
}
