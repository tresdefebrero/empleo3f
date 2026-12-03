export type TableSort = { orden: string; dir: "asc" | "desc" };
export type SortQuery = { orden?: unknown; dir?: unknown };
export const jobSortColumns = {
  puesto: "",
  ubicacion: "",
  estado: "",
  publicacion: "",
  postulaciones: "",
};
export const proposalSortColumns = {
  propuesta: "title COLLATE NOCASE",
  tipo: "kind",
  fecha: "created_at",
};
export const applicationSortColumns = {
  postulante: "name COLLATE NOCASE",
  oferta: "job_title COLLATE NOCASE",
  contacto: "email COLLATE NOCASE",
  fecha: "created_at",
  revision:
    "CASE WHEN dismissed_at IS NOT NULL THEN 0 WHEN reviewed_at IS NULL THEN 1 ELSE 2 END",
};
export const applicantSortColumns = {
  postulante: "name COLLATE NOCASE",
  contacto: "email COLLATE NOCASE",
  fecha: "created_at",
  estado: "(dismissed_at IS NOT NULL)",
};
export const subscriberSortColumns = {
  correo: "s.email COLLATE NOCASE",
  estado:
    "CASE WHEN s.verified=0 THEN 0 WHEN s.confirmation IS NOT NULL THEN 2 ELSE 1 END",
  activos:
    "CASE WHEN s.verified=0 THEN 'Sin activar' WHEN COALESCE(p.active,'[]')='[]' THEN 'Todos los sectores' ELSE substr(p.active,3) END COLLATE NOCASE",
  pendientes:
    "CASE WHEN s.confirmation IS NULL THEN 'Sin cambios pendientes' WHEN COALESCE(p.pending,'[]')='[]' THEN 'Todos los sectores' ELSE substr(p.pending,3) END COLLATE NOCASE",
};
export function tableSort(
  query: SortQuery,
  columns: Record<string, string>,
  fallback: string,
  defaultDirection: TableSort["dir"] = "asc",
): TableSort {
  if (typeof query.orden !== "string" || !Object.hasOwn(columns, query.orden))
    return { orden: fallback, dir: defaultDirection };
  return { orden: query.orden, dir: query.dir === "desc" ? "desc" : "asc" };
}
export function sqlOrder(
  columns: Record<string, string>,
  sort: TableSort,
  tie: string,
) {
  if (!Object.hasOwn(columns, sort.orden))
    throw Error("Columna de orden inválida");
  return (
    columns[sort.orden] + (sort.dir === "desc" ? " DESC" : " ASC") + ", " + tie
  );
}
export function tableUrl(
  base: string,
  filters: Record<string, string>,
  sort: TableSort,
  page?: number,
) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...filters, ...sort }))
    if (value) params.set(key, value);
  if (page && page > 1) params.set("pagina", String(page));
  return base + "?" + params;
}

const spanishOrder = new Intl.Collator("es", {
  numeric: true,
  sensitivity: "base",
});
export function compareTableValues(
  left: string | number,
  right: string | number,
  dir: TableSort["dir"],
) {
  const comparison =
    typeof left === "number" && typeof right === "number"
      ? left - right
      : spanishOrder.compare(String(left), String(right));
  return dir === "desc" ? -comparison : comparison;
}
