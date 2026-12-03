import { Link } from "@/components/ui/Link";
import { Heading } from "@/components/ui/Typography";

import { ArrowLeft } from "@/assets/icons";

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
            <Link navigation="next" href="/admin" variant="inline">
              Resumen
            </Link>
          </li>
          <li>
            <span aria-hidden="true">/ </span>
            <Link navigation="next" href="/admin/ofertas" variant="inline">
              Ofertas
            </Link>
          </li>
          <li aria-current="page">
            <span aria-hidden="true">/ </span>Crear oferta
          </li>
        </ol>
      </nav>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Heading as="h1" variant="page">Crear oferta</Heading>
        <Link navigation="next" href="/admin/ofertas" variant="secondary">
          <ArrowLeft size={16} aria-hidden />
          Volver a ofertas
        </Link>
      </div>
      <Editor />
    </>
  );
}
