import { DateTime } from "@/components/ui/DateTime";
import type { SortQuery } from "@/types/tables/sort";
import { historyPath as base } from "@/constants/admin/routes";
import { historyColumns } from "@/constants/admin/history";

import { TablePagination } from "@/components/ui/TablePagination";
import { Link } from "@/components/ui/Link";
import { Heading } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Controls";

import { requireAdmin } from "@/lib/auth/admin-session";
import { db } from "@/database/connection";
import { auditActionLabel } from "@/lib/admin/audit-presentation";
import { historyList } from "@/services/audit/audit-history";
import { tableSort, tableUrl } from "@/utils/tables/sort";
import { FilterSearchForm } from "@/components/ui/FilterSearchForm";
import { SelectInput } from "@/components/ui/SelectInput";
import {
  TableBody,
  DataTable,
  TableCell,
  TableHeader,
  TableCaption,
  TableHead,
  TableRow,
  TableEmptyRow,
} from "@/components/ui/DataTable";
import {
  SortableTableHeaders,
  TableSortInputs,
} from "@/components/ui/SortableTableHeader";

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
      <Heading as="h1" variant="page" className="my-6">
        Historial de actividad
      </Heading>
      <FilterSearchForm
        action={base}
        initialQuery={filters.q}
        label="Buscar por usuario o ID de registro"
        placeholder="Usuario o ID de registro"
      >
        <TableSortInputs sort={sort} />
        <SelectInput
          name="accion"
          variant="filter"
          label="Acción"
          defaultValue={filters.accion}
          options={[
            { value: "", label: "Todas" },
            ...actions.map((action) => ({
              value: action,
              label: auditActionLabel(action),
            })),
          ]}
        />
        <Button>Buscar</Button>
        <Link href={base} variant="inline">
          Limpiar
        </Link>
      </FilterSearchForm>
      <DataTable label="Actividad administrativa">
        <TableCaption>
          {total} {total === 1 ? "acción registrada" : "acciones registradas"}
        </TableCaption>
        <TableHead>
          <TableRow>
            <SortableTableHeaders
              columns={[
                ["fecha", "Fecha (Argentina)"],
                ["usuario", "Usuario"],
                ["accion", "Acción"],
                ["filas", "Filas modificadas"],
              ]}
              sort={sort}
              hrefForSort={(next) => tableUrl(base, filters, next)}
            />
            <TableHeader scope="col">Detalle</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell>
                <DateTime value={row.fecha} format="withSeconds" />
              </TableCell>
              <TableCell>{row.actor}</TableCell>
              <TableHeader scope="row">{auditActionLabel(row.action)}</TableHeader>
              <TableCell>{row.affected}</TableCell>
              <TableCell>
                <Link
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
        </TableBody>
      </DataTable>
      <TablePagination
        page={page}
        pages={pages}
        label="Páginas del historial"
        href={(next) => tableUrl(base, filters, sort, next)}
        className="my-5"
      />
    </>
  );
}
