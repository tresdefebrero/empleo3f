import type { SortDirection, TableSort } from "@/types/tables/sort";

type SortableTableNavigation =
  | { hrefForSort: (next: TableSort) => string; onSort?: never }
  | { onSort: (next: TableSort) => void; hrefForSort?: never };

export type SortableTableHeaderProps = SortableTableNavigation & {
  column: string;
  label: string;
  sort: TableSort;
  firstDirection?: SortDirection;
};

export type SortableTableHeadersProps = SortableTableNavigation & {
  columns: readonly (readonly [column: string, label: string, firstDirection?: SortDirection])[];
  sort: TableSort;
};

export type TableSortInputsProps = { sort: TableSort };
