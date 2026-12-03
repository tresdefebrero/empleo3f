import { link, primary } from "@/components/municipal-styles";
import { title } from "@/app/admin/styles";
import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-session";
export default async function AdminHome() {
  await requireAdmin();
  const count = (sql: string) => Number(db().prepare(sql).get()?.n || 0);
  return (
    <>
      <h1 className={title}>Administración</h1>
      <div className="my-8 flex flex-wrap items-center gap-4">
        <Link
          className={`${link} rounded-[0.6rem] bg-[#f1f4f3] p-6`}
          href="/admin/ofertas"
        >
          <strong className="block text-[2rem]">
            {count("SELECT COUNT(*) AS n FROM jobs")}
          </strong>
          Ofertas
        </Link>
        <Link
          className={`${link} rounded-[0.6rem] bg-[#f1f4f3] p-6`}
          href="/admin/postulaciones"
        >
          <strong className="block text-[2rem]">
            {count("SELECT COUNT(*) AS n FROM applications")}
          </strong>
          Postulaciones recibidas
        </Link>
        <Link
          className={`${link} rounded-[0.6rem] bg-[#f1f4f3] p-6`}
          href="/admin/propuestas"
        >
          <strong className="block text-[2rem]">
            {count(
              "SELECT COUNT(*) AS n FROM proposals WHERE status='pending'",
            )}
          </strong>
          Propuestas pendientes
        </Link>
      </div>
      <Link className={primary} href="/admin/ofertas/nueva">
        Crear oferta
      </Link>
    </>
  );
}
