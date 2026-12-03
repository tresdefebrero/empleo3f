import Link from "next/link";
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
import { AdminSelect } from "@/app/admin/AdminSelect";
import { AdminTable } from "@/app/admin/AdminTable";
import { SortHeader, SortInputs } from "@/app/admin/SortHeader";
import { caption, cell, filterItem, title } from "@/app/admin/styles";
import { link, primary } from "@/components/municipal-styles";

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
      <h1 className={title}>Historial de actividad</h1>
      <AdminSearchForm
        action={base}
        initialQuery={filters.q}
        label="Buscar por usuario o ID de registro"
        placeholder="Usuario o ID de registro"
      >
        <SortInputs sort={sort} />
        <AdminSelect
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
        <button className={primary}>Buscar</button>
        <Link href={base} className={link}>
          Limpiar
        </Link>
      </AdminSearchForm>
      <AdminTable label="Actividad administrativa">
        <caption className={caption}>
          {total} {total === 1 ? "acción registrada" : "acciones registradas"}
        </caption>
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
            <th scope="col" className={cell}>
              Detalle
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td className={cell}>{auditDate(row.fecha)}</td>
              <td className={cell}>{row.actor}</td>
              <th scope="row" className={cell}>
                {actionName(row.action)}
              </th>
              <td className={cell}>{row.affected}</td>
              <td className={cell}>
                <Link
                  href={base + "/" + encodeURIComponent(row.id)}
                  className={link}
                >
                  Ver registros
                </Link>
              </td>
            </tr>
          ))}
          {!rows.length && (
            <tr>
              <td colSpan={5} className={cell}>
                No hay acciones registradas para esta consulta.
              </td>
            </tr>
          )}
        </tbody>
      </AdminTable>
      <nav
        aria-label="Páginas del historial"
        className="my-5 flex items-center gap-4"
      >
        {page > 1 && (
          <Link className={link} href={tableUrl(base, filters, sort, page - 1)}>
            Anterior
          </Link>
        )}
        <span>
          Página {page} de {pages}
        </span>
        {page < pages && (
          <Link className={link} href={tableUrl(base, filters, sort, page + 1)}>
            Siguiente
          </Link>
        )}
      </nav>
    </>
  );
}
