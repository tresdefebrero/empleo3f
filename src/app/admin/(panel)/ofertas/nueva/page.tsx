import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { link, secondary } from "@/components/municipal-styles";
import { title } from "@/app/admin/styles";
import { requireAdmin } from "@/lib/admin-session";
import { Editor } from "../editor";
export default async function NewJob() {
  await requireAdmin();
  return (
    <>
      <nav
        aria-label="Ruta de navegación"
        className="mt-3 text-sm text-slate-600"
      >
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/admin" className={link}>
              Resumen
            </Link>
          </li>
          <li>
            <span aria-hidden="true">/ </span>
            <Link href="/admin/ofertas" className={link}>
              Ofertas
            </Link>
          </li>
          <li aria-current="page">
            <span aria-hidden="true">/ </span>Crear oferta
          </li>
        </ol>
      </nav>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className={title}>Crear oferta</h1>
        <Link href="/admin/ofertas" className={secondary}>
          <ArrowLeft size={16} aria-hidden />
          Volver a ofertas
        </Link>
      </div>
      <Editor />
    </>
  );
}
