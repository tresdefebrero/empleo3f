import { link, primary } from "@/components/municipal-styles";
import { toolbar } from "@/app/admin/styles";
import { requireAdmin } from "@/lib/admin-session";
import { signOut } from "../actions";
import Link from "next/link";
import type { ReactNode } from "react";
export const dynamic = "force-dynamic";
export default async function PanelLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireAdmin();
  return (
    <main className="mx-auto min-h-[72vh] max-w-[68rem] bg-white p-[clamp(1.25rem,5vw,4rem)] text-navy max-[600px]:p-[1.1rem]">
      <header className={toolbar}>
        <nav
          className="flex flex-wrap items-center gap-4 max-[600px]:gap-[0.6rem]"
          aria-label="Administración"
        >
          <Link className={link} href="/admin">
            Administración
          </Link>
          <Link className={link} href="/admin/ofertas">
            Ofertas
          </Link>
          <Link className={link} href="/admin/postulaciones">
            Postulaciones
          </Link>
          <Link className={link} href="/admin/propuestas">
            Propuestas
          </Link>
          <Link className={link} href="/">
            Portal público
          </Link>
        </nav>
        <form action={signOut}>
          <button className={primary}>Cerrar sesión</button>
        </form>
      </header>
      {children}
    </main>
  );
}
