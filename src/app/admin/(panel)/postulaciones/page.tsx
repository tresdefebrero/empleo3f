import { Button } from "@/components/ui/Controls";
import { SortHeader, SortInputs } from "@/app/admin/SortHeader";
import {
  tableSort,
  tableUrl,
  applicationSortColumns,
  sqlOrder,
  type SortQuery,
} from "@/lib/admin-sort";
import { SelectInput } from "@/components/ui/ApplicationInputs";
import { AdminSearchForm } from "@/app/admin/AdminSearchForm";
import { DataTable, TableCell, TableHeader, TableCaption } from "@/components/ui/DataTable";
import { link } from "@/components/municipal-styles";
import { filterItem, title } from "@/app/admin/styles";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin-session";
import { db } from "@/lib/db";
import { ApplicationReview } from "./application-review";

export default async function Applications({
  searchParams,
}: {
  searchParams: Promise<
    SortQuery & {
      pagina?: string | string[];
      q?: string | string[];
      oferta?: string | string[];
      estado?: string | string[];
    }
  >;
}) {
  await requireAdmin();
  const database = db();
  const raw = await searchParams;
  const q = typeof raw.q === "string" ? raw.q : "",
    oferta = typeof raw.oferta === "string" ? raw.oferta : "",
    pagina = typeof raw.pagina === "string" ? raw.pagina : "";
  const estado =
    raw.estado === "nuevas" || raw.estado === "descartadas" ? raw.estado : "";

  const sort = tableSort(raw, applicationSortColumns, "fecha", "desc");
  const base = "/admin/postulaciones";
  const sortFilters = { q, oferta, estado };
  const query = "%" + q.trim().replace(/[\\%_]/g, "\\$&") + "%";
  const filter =
    (estado === "nuevas"
      ? "WHERE reviewed_at IS NULL AND dismissed_at IS NULL AND "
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
      "SELECT id,job_title,name,email,phone,created_at,reviewed_at,dismissed_at FROM applications " +
        filter +
        ` ORDER BY ${sqlOrder(applicationSortColumns, sort, "rowid DESC")} LIMIT 30 OFFSET ?`,
    )
    .all(...bindings, (page - 1) * 30);
  const options = database
    .prepare(
      `SELECT id AS key,title FROM jobs UNION ALL
    SELECT job_key AS key,MAX(job_title)||' (eliminada)' AS title FROM applications WHERE job_id IS NULL GROUP BY job_key ORDER BY title`,
    )
    .all();
  const pageHref = (n: number) => tableUrl(base, sortFilters, sort, n);
  return (
    <>
      <h1 className={title}>Postulaciones</h1>
      <AdminSearchForm
        action="/admin/postulaciones"
        initialQuery={q}
        label="Buscar postulante"
        placeholder="Nombre o correo"
      >
        <SortInputs sort={sort} />
        <SelectInput
          className={filterItem}
          label="Oferta"
          name="oferta"
          defaultValue={oferta}
          options={[
            { value: "", label: "Todas" },
            ...options.map((o) => ({
              value: String(o.key),
              label: String(o.title),
            })),
          ]}
        />
        <SelectInput
          className={filterItem}
          label="Estado"
          name="estado"
          defaultValue={estado}
          options={[
            { value: "", label: "Todas" },
            { value: "nuevas", label: "Nuevas" },
            { value: "descartadas", label: "Descartadas" },
          ]}
        />
        <Button>Buscar</Button>
        <Link className={`${link} py-[0.6rem]`} href="/admin/postulaciones">
          Limpiar
        </Link>
      </AdminSearchForm>
      <DataTable label="Tabla de postulantes">
        <TableCaption>
          {total} {total === 1 ? "postulación" : "postulaciones"}
        </TableCaption>
        <thead className="bg-navy text-white">
          <tr>
            {[
              ["postulante", "Postulante"],
              ["oferta", "Oferta"],
              ["contacto", "Contacto"],
              ["fecha", "Fecha (UTC)"],
            ].map(([column, label]) => (
              <SortHeader
                key={column}
                column={column}
                label={label}
                sort={sort}
                base={base}
                filters={sortFilters}
              />
            ))}
            <TableHeader className="whitespace-nowrap" scope="col">
              Detalle
            </TableHeader>
            <SortHeader
              column="revision"
              label="Revisión"
              sort={sort}
              base={base}
              filters={sortFilters}
            />
          </tr>
        </thead>
        <tbody>
          {results.map((row) => (
            <tr key={String(row.id)}>
              <TableHeader className="font-semibold" scope="row">
                {String(row.name)}
              </TableHeader>
              <TableCell>{String(row.job_title)}</TableCell>
              <TableCell>
                {String(row.email)}
                {row.phone ? (
                  <>
                    <br />
                    {String(row.phone)}
                  </>
                ) : null}
              </TableCell>
              <TableCell>{String(row.created_at)}</TableCell>
              <ApplicationReview
                id={String(row.id)}
                name={String(row.name)}
                reviewedAt={row.reviewed_at ? String(row.reviewed_at) : null}
                dismissed={!!row.dismissed_at}
              />
            </tr>
          ))}
          {total === 0 && (
            <tr>
              <TableCell colSpan={6}>
                No se encontraron postulaciones para esta búsqueda.
              </TableCell>
            </tr>
          )}
        </tbody>
      </DataTable>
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
