import type { SortDirection, TableSort } from "@/types/tables/sort";

export type SortableTableHeaderProps = {
  column: string;
  label: string;
  sort: TableSort;
  firstDirection?: SortDirection;
} & (
  | { hrefForSort: (next: TableSort) => string; onSort?: never }
  | { onSort: (next: TableSort) => void; hrefForSort?: never }
);

export type TableSortInputsProps = { sort: TableSort };
