import { AdminSearchForm } from "@/app/admin/AdminSearchForm";
import { AdminTable } from "@/app/admin/AdminTable";
import { control, label, link, primary } from "@/components/municipal-styles";
import { caption, cell, filterItem, title } from "@/app/admin/styles";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin-session";
import { db } from "@/lib/db";
import { markReviewed } from "./actions";

export default async function Applications({
  searchParams,
}: {
  searchParams: Promise<{
    pagina?: string | string[];
    q?: string | string[];
    oferta?: string | string[];
    estado?: string | string[];
  }>;
}) {
  await requireAdmin();
  const database = db();
  const raw = await searchParams;
  const q = typeof raw.q === "string" ? raw.q : "",
    oferta = typeof raw.oferta === "string" ? raw.oferta : "",
    pagina = typeof raw.pagina === "string" ? raw.pagina : "";
  const estado =
    raw.estado === "nuevas" || raw.estado === "descartadas" ? raw.estado : "";

  const query = "%" + q.trim().replace(/[\\%_]/g, "\\$&") + "%";
  const filter =
    (estado === "nuevas"
      ? "WHERE reviewed_at IS NULL AND "
      : estado === "descartadas"
        ? "WHERE dismissed_at IS NOT NULL AND "
        : "WHERE ") +
    "(?='' OR job_key=?) AND (name LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\')";
  const bindings = [oferta, oferta, query, query];
  const total = Number(
    database
      .prepare("SELECT COUNT(*) AS n FROM applications " + filter)
      .get(...bindings)?.n || 0,
  );
  const pages = Math.max(1, Math.ceil(total / 30));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(pagina) || 1)));
  const results = database
    .prepare(
      "SELECT id,job_title,name,email,phone,created_at,reviewed_at,dismissed_at,answers FROM applications " +
        filter +
        " ORDER BY created_at DESC,rowid DESC LIMIT 30 OFFSET ?",
    )
    .all(...bindings, (page - 1) * 30);
  const options = database
    .prepare(
      `SELECT id AS key,title FROM jobs UNION ALL
    SELECT job_key AS key,MAX(job_title)||' (eliminada)' AS title FROM applications WHERE job_id IS NULL GROUP BY job_key ORDER BY title`,
    )
    .all();
  const pageHref = (n: number) =>
    "/admin/postulaciones?" +
    new URLSearchParams({ q, oferta, estado, pagina: String(n) });
  return (
    <>
      <h1 className={title}>Postulaciones</h1>
      <AdminSearchForm
        action="/admin/postulaciones"
        initialQuery={q}
        label="Buscar postulante"
        placeholder="Nombre o correo"
      >
        <label className={`${label} ${filterItem}`}>
          Oferta
          <select className={control} name="oferta" defaultValue={oferta}>
            <option value="">Todas</option>
            {options.map((o) => (
              <option key={String(o.key)} value={String(o.key)}>
                {String(o.title)}
              </option>
            ))}
          </select>
        </label>
        <label className={`${label} ${filterItem}`}>
          Estado
          <select className={control} name="estado" defaultValue={estado}>
            <option value="">Todas</option>
            <option value="nuevas">Nuevas</option>
            <option value="descartadas">Descartadas</option>
          </select>
        </label>
        <button className={primary}>Buscar</button>
        <Link className={`${link} py-[0.6rem]`} href="/admin/postulaciones">
          Limpiar
        </Link>
      </AdminSearchForm>
      <AdminTable label="Tabla de postulantes">
        <caption className={caption}>
          {total} {total === 1 ? "postulación" : "postulaciones"}
        </caption>
        <thead className="bg-navy text-white">
          <tr>
            <th className={`${cell} whitespace-nowrap`} scope="col">
              Postulante
            </th>
            <th className={`${cell} whitespace-nowrap`} scope="col">
              Oferta
            </th>
            <th className={`${cell} whitespace-nowrap`} scope="col">
              Contacto
            </th>
            <th className={`${cell} whitespace-nowrap`} scope="col">
              Fecha (UTC)
            </th>
            <th className={`${cell} whitespace-nowrap`} scope="col">
              Detalle
            </th>
            <th className={cell} scope="col">
              Revisión
            </th>
          </tr>
        </thead>
        <tbody>
          {results.map((row) => (
            <tr key={String(row.id)}>
              <th className={`${cell} font-semibold`} scope="row">
                {String(row.name)}
              </th>
              <td className={cell}>{String(row.job_title)}</td>
              <td className={cell}>
                {String(row.email)}
                {row.phone ? (
                  <>
                    <br />
                    {String(row.phone)}
                  </>
                ) : null}
              </td>
              <td className={cell}>{String(row.created_at)}</td>
              <td className={cell}>
                <details>
                  <summary className="cursor-pointer whitespace-nowrap">
                    Respuestas y CV
                  </summary>
                  <dl className="min-w-60 max-w-[30rem]">
                    {(
                      JSON.parse(String(row.answers)) as {
                        label: string;
                        answer: string | string[];
                      }[]
                    ).map((a, i) => (
                      <div key={i}>
                        <dt className="font-[650]">{a.label}</dt>
                        <dd className="mb-3 wrap-anywhere whitespace-pre-line">
                          {(Array.isArray(a.answer)
                            ? a.answer.join(", ")
                            : a.answer) || "Sin respuesta"}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <a className={link} href={"/api/admin/cv/" + row.id}>
                    Descargar CV en PDF
                  </a>
                </details>
              </td>
              <td className={cell}>
                {row.reviewed_at ? (
                  <span>
                    {row.dismissed_at ? "Descartada" : "Revisada"}{" "}
                    <span className="block text-xs text-slate-600">
                      {String(row.dismissed_at ?? row.reviewed_at)} UTC
                    </span>
                  </span>
                ) : (
                  <>
                    <span className="block font-semibold">Nueva</span>
                    <form
                      action={markReviewed.bind(null, String(row.id), {
                        q,
                        oferta,
                        estado,
                        pagina: String(page),
                      })}
                    >
                      <button
                        aria-label={
                          "Marcar como revisada la postulación de " +
                          row.name +
                          " a " +
                          row.job_title
                        }
                        className={`${link} min-h-10 text-left`}
                      >
                        Marcar como revisada
                      </button>
                    </form>
                  </>
                )}
              </td>
            </tr>
          ))}
          {total === 0 && (
            <tr>
              <td className={cell} colSpan={6}>
                No se encontraron postulaciones para esta búsqueda.
              </td>
            </tr>
          )}
        </tbody>
      </AdminTable>
      {pages > 1 && (
        <nav className="mt-4 flex gap-4" aria-label="Páginas de postulaciones">
          {page > 1 && (
            <Link className={link} href={pageHref(page - 1)}>
              Anterior
            </Link>
          )}
          Página {page} de {pages}{" "}
          {page < pages && (
            <Link className={link} href={pageHref(page + 1)}>
              Siguiente
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
