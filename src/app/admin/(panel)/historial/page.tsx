import { Link } from "@/components/ui/Link";
import { Heading } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Controls";

import { requireAdmin } from "@/lib/admin-session";
import { db } from "@/lib/db";
import {
  actionName,
  auditDate,
  historyColumns,
  historyList,
} from "@/lib/audit-history";
import { tableSort, tableUrl, type SortQuery } from "@/lib/admin-sort";
import { AdminSearchForm } from "@/app/admin/AdminSearchForm";
import { SelectInput } from "@/components/ui/ApplicationInputs";
import { DataTable, TableCell, TableHeader, TableCaption } from "@/components/ui/DataTable";
import { SortHeader, SortInputs } from "@/app/admin/SortHeader";
import { filterItem } from "@/app/admin/styles";

const base = "/admin/historial";
export default async function History({
  searchParams,
}: {
  searchParams: Promise<
    SortQuery & { q?: string; accion?: string; pagina?: string }
  >;
}) {
  await requireAdmin();
  const params = await searchParams;
  const filters = { q: params.q ?? "", accion: params.accion ?? "" };
  const sort = tableSort(params, historyColumns, "fecha", "desc");
  const { actions, total, page, pages, rows } = historyList(
    db(),
    filters.accion,
    filters.q,
    Number(params.pagina),
    sort,
  );
  return (
    <>
      <Heading as="h1" variant="page">Historial de actividad</Heading>
      <AdminSearchForm
        action={base}
        initialQuery={filters.q}
        label="Buscar por usuario o ID de registro"
        placeholder="Usuario o ID de registro"
      >
        <SortInputs sort={sort} />
        <SelectInput
          name="accion"
          className={filterItem}
          label="Acción"
          defaultValue={filters.accion}
          options={[
            { value: "", label: "Todas" },
            ...actions.map((action) => ({
              value: action,
              label: actionName(action),
            })),
          ]}
        />
        <Button>Buscar</Button>
        <Link navigation="next" href={base} variant="inline">
          Limpiar
        </Link>
      </AdminSearchForm>
      <DataTable label="Actividad administrativa">
        <TableCaption>
          {total} {total === 1 ? "acción registrada" : "acciones registradas"}
        </TableCaption>
        <thead className="bg-navy text-white">
          <tr>
            {[
              ["fecha", "Fecha (Argentina)"],
              ["usuario", "Usuario"],
              ["accion", "Acción"],
              ["filas", "Filas modificadas"],
            ].map(([column, label]) => (
              <SortHeader
                key={column}
                {...{ column, label, sort, base, filters }}
              />
            ))}
            <TableHeader scope="col">
              Detalle
            </TableHeader>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <TableCell>{auditDate(row.fecha)}</TableCell>
              <TableCell>{row.actor}</TableCell>
              <TableHeader scope="row">
                {actionName(row.action)}
              </TableHeader>
              <TableCell>{row.affected}</TableCell>
              <TableCell>
                <Link navigation="next"
                  href={base + "/" + encodeURIComponent(row.id)}
                  variant="inline"
                >
                  Ver registros
                </Link>
              </TableCell>
            </tr>
          ))}
          {!rows.length && (
            <tr>
              <TableCell colSpan={5}>
                No hay acciones registradas para esta consulta.
              </TableCell>
            </tr>
          )}
        </tbody>
      </DataTable>
      <nav
        aria-label="Páginas del historial"
        className="my-5 flex items-center gap-4"
      >
        {page > 1 && (
          <Link navigation="next" variant="inline" href={tableUrl(base, filters, sort, page - 1)}>
            Anterior
          </Link>
        )}
        <span>
          Página {page} de {pages}
        </span>
        {page < pages && (
          <Link navigation="next" variant="inline" href={tableUrl(base, filters, sort, page + 1)}>
            Siguiente
          </Link>
        )}
      </nav>
    </>
  );
}
