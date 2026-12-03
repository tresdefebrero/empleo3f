import { Link } from "@/components/ui/Link";
import { Heading } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Controls";
import { SortHeader, SortInputs } from "@/app/admin/SortHeader";
import {
  tableSort,
  tableUrl,
  subscriberSortColumns,
  type SortQuery,
} from "@/lib/admin-sort";
import { SelectInput } from "@/components/ui/ApplicationInputs";

import { AdminSearchForm } from "@/app/admin/AdminSearchForm";
import { DataTable, TableCell, TableHeader, TableCaption } from "@/components/ui/DataTable";
import { filterItem } from "@/app/admin/styles";

import { listAdminSubscribers } from "@/lib/admin-subscribers";
import { requireAdmin } from "@/lib/admin-session";
import { db } from "@/lib/db";
import { readNewsletterFrequency } from "@/services/subscriptions";
import { FrequencySettings } from "./frequency-form";

const base = "/admin/suscripciones";
const sectorText = (sectors: string[]) =>
  sectors.length ? sectors.join(", ") : "Todos los sectores";
const states = {
  verificadas: "Verificadas",
  pendientes: "Pendientes de verificación",
  cambios: "Cambio de sectores pendiente",
};
export default async function Subscriptions({
  searchParams,
}: {
  searchParams: Promise<
    SortQuery & { q?: string; estado?: string; pagina?: string }
  >;
}) {
  await requireAdmin();
  const params = await searchParams;
  const query = params.q || "",
    state =
      params.estado && Object.hasOwn(states, params.estado)
        ? params.estado
        : "";
  const sort = tableSort(params, subscriberSortColumns, "correo");
  const sortFilters = { q: query, estado: state };
  const database = db();
  const { rows, total, page, pages } = listAdminSubscribers(
    database,
    query,
    state,
    Number(params.pagina),
    sort,
  );
  function pageUrl(next: number) {
    return tableUrl(base, sortFilters, sort, next);
  }
  return (
    <>
      <header className="flex items-center justify-between gap-2">
        <Heading as="h1" className={title + " max-sm:text-2xl"}>Suscripciones</Heading>
        <FrequencySettings current={readNewsletterFrequency(database)} />
      </header>
      <AdminSearchForm
        action={base}
        initialQuery={query}
        label="Buscar correo electrónico"
        placeholder="Correo electrónico"
      >
        <SortInputs sort={sort} />
        <SelectInput
          className={filterItem}
          label="Estado"
          name="estado"
          defaultValue={state}
          options={[
            { value: "", label: "Todos" },
            ...Object.entries(states).map(([value, label]) => ({
              value,
              label,
            })),
          ]}
        />
        <Button>Buscar</Button>
        <Link navigation="next" variant="inline" className="py-2" href={base}>
          Limpiar
        </Link>
      </AdminSearchForm>
      <DataTable label="Tabla de suscripciones">
        <TableCaption>
          {total} {total === 1 ? "suscripción" : "suscripciones"}
        </TableCaption>
        <thead className="bg-navy text-white">
          <tr>
            {[
              ["correo", "Correo electrónico"],
              ["estado", "Estado"],
              ["activos", "Sectores activos"],
              ["pendientes", "Sectores pendientes de confirmación"],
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
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <TableHeader
                scope="row"
                className="font-semibold [overflow-wrap:anywhere]"
              >
                {row.email}
              </TableHeader>
              <TableCell>
                <span>
                  {row.verified ? "Verificada" : "Pendiente de verificación"}
                </span>
                {row.verified && row.pending && (
                  <span className="mt-1 block text-xs font-semibold text-slate-700">
                    Cambio de sectores pendiente
                  </span>
                )}
              </TableCell>
              <TableCell>
                {row.active === null ? "Sin activar" : sectorText(row.active)}
              </TableCell>
              <TableCell>
                {row.pending === null
                  ? "Sin cambios pendientes"
                  : sectorText(row.pending)}
                {row.pending && row.requestedAt < Date.now() - 86400000 && (
                  <span className="mt-1 block text-xs text-slate-600">
                    El enlace de confirmación venció.
                  </span>
                )}
              </TableCell>
            </tr>
          ))}
          {!rows.length && (
            <tr>
              <TableCell colSpan={4}>
                {query || state
                  ? "Ninguna suscripción coincide con la búsqueda."
                  : "Todavía no hay suscripciones."}
              </TableCell>
            </tr>
          )}
        </tbody>
      </DataTable>
      {pages > 1 && (
        <nav
          aria-label="Páginas de suscripciones"
          className="my-4 flex flex-wrap items-center gap-4"
        >
          {page > 1 && (
            <Link navigation="next" variant="inline" href={pageUrl(page - 1)}>
              Anterior
            </Link>
          )}
          <span>
            Página {page} de {pages}
          </span>
          {page < pages && (
            <Link navigation="next" variant="inline" href={pageUrl(page + 1)}>
              Siguiente
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
