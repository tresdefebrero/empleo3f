import Link from "next/link";
import { AdminSearchForm } from "@/app/admin/AdminSearchForm";
import { AdminTable } from "@/app/admin/AdminTable";
import { caption, cell, filterItem, title } from "@/app/admin/styles";
import { control, label, link, primary } from "@/components/municipal-styles";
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
  searchParams: Promise<{ q?: string; estado?: string; pagina?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const query = params.q || "",
    state =
      params.estado && Object.hasOwn(states, params.estado)
        ? params.estado
        : "";
  const database = db();
  const { rows, total, page, pages } = listAdminSubscribers(
    database,
    query,
    state,
    Number(params.pagina),
  );
  function pageUrl(next: number) {
    const url = new URLSearchParams({ pagina: String(next) });
    if (query) url.set("q", query);
    if (state) url.set("estado", state);
    return base + "?" + url;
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
        <label className={label + " " + filterItem}>
          Estado
          <select className={control} name="estado" defaultValue={state}>
            <option value="">Todos</option>
            {Object.entries(states).map(([value, text]) => (
              <option key={value} value={value}>
                {text}
              </option>
            ))}
          </select>
        </label>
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
              "Correo electrónico",
              "Estado",
              "Sectores activos",
              "Sectores pendientes de confirmación",
            ].map((h) => (
              <th className={cell} scope="col" key={h}>
                {h}
              </th>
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
