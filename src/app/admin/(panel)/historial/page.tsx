import { historyPath as base } from "@/constants/admin/routes";
import { historyColumns } from "@/constants/admin/history";
import { filterFieldClass } from "@/constants/ui/forms";

import { TablePagination } from "@/components/ui/TablePagination";
import { Link } from "@/components/ui/Link";
import { Heading } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Controls";

import { requireAdmin } from "@/lib/admin-session";
import { db } from "@/lib/db";
import { actionName, auditDate, historyList } from "@/lib/audit-history";
import { tableSort, tableUrl, type SortQuery } from "@/lib/admin-sort";
import { FilterSearchForm } from "@/components/ui/FilterSearchForm";
import { SelectInput } from "@/components/ui/ApplicationInputs";
import {
  DataTable,
  TableCell,
  TableHeader,
  TableCaption,
  TableHead,
  TableRow,
  TableEmptyRow,
} from "@/components/ui/DataTable";
import { SortHeader, SortInputs } from "@/app/admin/SortHeader";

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
      <Heading as="h1" variant="page">
        Historial de actividad
      </Heading>
      <FilterSearchForm
        action={base}
        initialQuery={filters.q}
        label="Buscar por usuario o ID de registro"
        placeholder="Usuario o ID de registro"
      >
        <SortInputs sort={sort} />
        <SelectInput
          name="accion"
          className={filterFieldClass}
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
      </FilterSearchForm>
      <DataTable label="Actividad administrativa">
        <TableCaption>
          {total} {total === 1 ? "acción registrada" : "acciones registradas"}
        </TableCaption>
        <TableHead>
          <TableRow>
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
            <TableHeader scope="col">Detalle</TableHeader>
          </TableRow>
        </TableHead>
        <tbody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell>{auditDate(row.fecha)}</TableCell>
              <TableCell>{row.actor}</TableCell>
              <TableHeader scope="row">{actionName(row.action)}</TableHeader>
              <TableCell>{row.affected}</TableCell>
              <TableCell>
                <Link
                  navigation="next"
                  href={base + "/" + encodeURIComponent(row.id)}
                  variant="inline"
                >
                  Ver registros
                </Link>
              </TableCell>
            </TableRow>
          ))}
          {!rows.length && (
            <TableEmptyRow columns={5}>
              No hay acciones registradas para esta consulta.
            </TableEmptyRow>
          )}
        </tbody>
      </DataTable>
      <TablePagination
        page={page}
        pages={pages}
        label="Páginas del historial"
        href={(next) => tableUrl(base, filters, sort, next)}
        navigation="next"
        className="my-5"
      />
    </>
  );
}
