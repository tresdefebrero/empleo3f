import type { SortableTableHeaderProps, SortableTableHeadersProps, TableSortInputsProps } from "@/types/ui/sortable-table-header";
import { ArrowDown, ArrowUp, ArrowUpDown } from "@/assets/icons";

import { useTranslations } from "next-intl";
import { Button } from "./Controls";
import { TableHeader } from "./DataTable";
import { HiddenInput } from "./FormLayout";
import { Link } from "./Link";

const sortControlClass =
  "inline-flex items-center gap-1 py-1 text-left font-semibold underline-offset-4 hover:underline focus-visible:outline-2";

export function SortableTableHeader({
  column,
  label,
  sort,
  firstDirection = "asc",
  ...navigation
}: SortableTableHeaderProps) {
  const direction = sort.orden === column ? sort.dir : undefined;
  const nextDirection = direction
    ? direction === "asc"
      ? "desc"
      : "asc"
    : firstDirection;
  const next = { orden: column, dir: nextDirection };
  const t = useTranslations("table");
  const Icon =
    direction === "asc"
      ? ArrowUp
      : direction === "desc"
        ? ArrowDown
        : ArrowUpDown;
  const ariaSort = direction
    ? direction === "asc"
      ? "ascending"
      : "descending"
    : undefined;
  const ariaLabel = t(
    nextDirection === "asc" ? "sortAscending" : "sortDescending",
    { label },
  );
  const content = (
    <>
      {label}
      <Icon className="shrink-0" size={14} aria-hidden />
    </>
  );

  return (
    <TableHeader scope="col" aria-sort={ariaSort}>
      {navigation.onSort ? (
        <Button
          variant="custom"
          type="button"
          className={sortControlClass}
          aria-label={ariaLabel}
          onClick={() => navigation.onSort?.(next)}
        >
          {content}
        </Button>
      ) : (
        <Link
          href={navigation.hrefForSort(next)}
          scroll={false}
          className={sortControlClass}
          aria-label={ariaLabel}
        >
          {content}
        </Link>
      )}
    </TableHeader>
  );
}

export function SortableTableHeaders({
  columns,
  sort,
  ...navigation
}: SortableTableHeadersProps) {
  return columns.map(([column, label, firstDirection]) => (
    <SortableTableHeader
      key={column}
      column={column}
      label={label}
      sort={sort}
      firstDirection={firstDirection}
      {...navigation}
    />
  ));
}

export function TableSortInputs({ sort }: TableSortInputsProps) {
  return (
    <>
      <HiddenInput name="orden" value={sort.orden} />
      <HiddenInput name="dir" value={sort.dir} />
    </>
  );
}
