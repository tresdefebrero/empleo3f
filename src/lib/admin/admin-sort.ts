export {
  jobSortColumns,
  proposalSortColumns,
  applicationSortColumns,
  applicantSortColumns,
  subscriberSortColumns,
} from "@/constants/admin/sort";
import type { TableSort } from "@/lib/tables/sort";
export type { TableSort } from "@/lib/tables/sort";
export type SortQuery = { orden?: unknown; dir?: unknown };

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
