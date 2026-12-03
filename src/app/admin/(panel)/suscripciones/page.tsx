import { SortHeader, SortInputs } from "@/app/admin/SortHeader";
import {
  tableSort,
  tableUrl,
  subscriberSortColumns,
  type SortQuery,
} from "@/lib/admin-sort";
import { AdminSelect } from "@/app/admin/AdminSelect";
import Link from "next/link";
import { AdminSearchForm } from "@/app/admin/AdminSearchForm";
import { AdminTable } from "@/app/admin/AdminTable";
import { caption, cell, filterItem, title } from "@/app/admin/styles";
import { link, primary } from "@/components/municipal-styles";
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
        <h1 className={title + " max-sm:text-2xl"}>Suscripciones</h1>
        <FrequencySettings current={readNewsletterFrequency(database)} />
      </header>
      <AdminSearchForm
        action={base}
        initialQuery={query}
        label="Buscar correo electrónico"
        placeholder="Correo electrónico"
      >
        <SortInputs sort={sort} />
        <AdminSelect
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
        <button className={primary}>Buscar</button>
        <Link className={link + " py-2"} href={base}>
          Limpiar
        </Link>
      </AdminSearchForm>
      <AdminTable label="Tabla de suscripciones">
        <caption className={caption}>
          {total} {total === 1 ? "suscripción" : "suscripciones"}
        </caption>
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
              <th
                scope="row"
                className={cell + " font-semibold [overflow-wrap:anywhere]"}
              >
                {row.email}
              </th>
              <td className={cell}>
                <span>
                  {row.verified ? "Verificada" : "Pendiente de verificación"}
                </span>
                {row.verified && row.pending && (
                  <span className="mt-1 block text-xs font-semibold text-slate-700">
                    Cambio de sectores pendiente
                  </span>
                )}
              </td>
              <td className={cell}>
                {row.active === null ? "Sin activar" : sectorText(row.active)}
              </td>
              <td className={cell}>
                {row.pending === null
                  ? "Sin cambios pendientes"
                  : sectorText(row.pending)}
                {row.pending && row.requestedAt < Date.now() - 86400000 && (
                  <span className="mt-1 block text-xs text-slate-600">
                    El enlace de confirmación venció.
                  </span>
                )}
              </td>
            </tr>
          ))}
          {!rows.length && (
            <tr>
              <td className={cell} colSpan={4}>
                {query || state
                  ? "Ninguna suscripción coincide con la búsqueda."
                  : "Todavía no hay suscripciones."}
              </td>
            </tr>
          )}
        </tbody>
      </AdminTable>
      {pages > 1 && (
        <nav
          aria-label="Páginas de suscripciones"
          className="my-4 flex flex-wrap items-center gap-4"
        >
          {page > 1 && (
            <Link className={link} href={pageUrl(page - 1)}>
              Anterior
            </Link>
          )}
          <span>
            Página {page} de {pages}
          </span>
          {page < pages && (
            <Link className={link} href={pageUrl(page + 1)}>
              Siguiente
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
