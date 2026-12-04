import type { TableSort } from "@/types/tables/sort";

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
