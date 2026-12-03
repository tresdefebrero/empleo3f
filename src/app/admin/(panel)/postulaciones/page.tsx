import { adminApplicationPageSize } from "@/constants/pagination";
import { applicationSortColumns } from "@/constants/admin/sort";
import { filterFieldClass } from "@/constants/ui/forms";

import { TablePagination } from "@/components/ui/TablePagination";
import { Link } from "@/components/ui/Link";
import { Heading } from "@/components/ui/Typography";
import { and, count, isNull, isNotNull, sql } from "drizzle-orm";
import { Button } from "@/components/ui/Controls";
import { SortHeader, SortInputs } from "@/app/admin/SortHeader";
import {
  tableSort,
  tableUrl,
  sqlOrder,
  type SortQuery,
} from "@/lib/admin-sort";
import { SelectInput } from "@/components/ui/ApplicationInputs";
import { FilterSearchForm } from "@/components/ui/FilterSearchForm";
import {
  DataTable,
  TableCell,
  TableHeader,
  TableCaption,
  TableHead,
  TableRow,
  TableEmptyRow,
} from "@/components/ui/DataTable";

import { requireAdmin } from "@/lib/admin-session";
import { db } from "@/lib/db";
import { applications } from "@/lib/schema";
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
  const review =
    estado === "nuevas"
      ? and(isNull(applications.reviewed_at), isNull(applications.dismissed_at))
      : estado === "descartadas"
        ? isNotNull(applications.dismissed_at)
        : undefined;
  const filter = and(
    review,
    sql`
    (${oferta}='' OR ${applications.job_key}=${oferta})
      AND (${applications.name} LIKE ${query} ESCAPE '\\' OR ${applications.email} LIKE ${query} ESCAPE '\\')
  `,
  );
  const total =
    database.select({ n: count() }).from(applications).where(filter).get()?.n ??
    0;
  const pages = Math.max(1, Math.ceil(total / adminApplicationPageSize));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(pagina) || 1)));
  const results = database
    .select({
      id: applications.id,
      job_title: applications.job_title,
      name: applications.name,
      email: applications.email,
      phone: applications.phone,
      created_at: applications.created_at,
      reviewed_at: applications.reviewed_at,
      dismissed_at: applications.dismissed_at,
    })
    .from(applications)
    .where(filter)
    .orderBy(sql.raw(sqlOrder(applicationSortColumns, sort, "rowid DESC")))
    .limit(adminApplicationPageSize)
    .offset((page - 1) * adminApplicationPageSize)
    .all();
  const options = database.all(sql`SELECT id AS key,title FROM jobs UNION ALL
    SELECT job_key AS key,MAX(job_title)||' (eliminada)' AS title FROM applications WHERE job_id IS NULL GROUP BY job_key ORDER BY title`);
  const pageHref = (n: number) => tableUrl(base, sortFilters, sort, n);
  return (
    <>
      <Heading as="h1" variant="page">
        Postulaciones
      </Heading>
      <FilterSearchForm
        action="/admin/postulaciones"
        initialQuery={q}
        label="Buscar postulante"
        placeholder="Nombre o correo"
      >
        <SortInputs sort={sort} />
        <SelectInput
          className={filterFieldClass}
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
          className={filterFieldClass}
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
        <Link
          navigation="next"
          variant="inline"
          className="py-[0.6rem]"
          href="/admin/postulaciones"
        >
          Limpiar
        </Link>
      </FilterSearchForm>
      <DataTable label="Tabla de postulantes">
        <TableCaption>
          {total} {total === 1 ? "postulación" : "postulaciones"}
        </TableCaption>
        <TableHead>
          <TableRow>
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
          </TableRow>
        </TableHead>
        <tbody>
          {results.map((row) => (
            <TableRow key={String(row.id)}>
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
            </TableRow>
          ))}
          {total === 0 && (
            <TableEmptyRow columns={6}>
              No se encontraron postulaciones para esta búsqueda.
            </TableEmptyRow>
          )}
        </tbody>
      </DataTable>
      {pages > 1 && (
        <TablePagination
          page={page}
          pages={pages}
          label="Páginas de postulaciones"
          href={pageHref}
          navigation="next"
          className="mt-4"
        />
      )}
    </>
  );
}
