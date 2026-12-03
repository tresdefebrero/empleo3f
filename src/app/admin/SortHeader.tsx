import { Link } from "@/components/ui/Link";
import { TableHeader } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Controls";

import { ArrowDown, ArrowUp, ArrowUpDown } from "@/assets/icons";

import { tableUrl, type TableSort } from "@/lib/admin-sort";

type Navigate =
  | { base: string; filters: Record<string, string>; onSort?: never }
  | { base?: never; filters?: never; onSort: (next: TableSort) => void };
export function SortHeader({
  column,
  label,
  sort,
  firstDirection = "asc",
  ...navigation
}: {
  column: string;
  label: string;
  sort: TableSort;
  firstDirection?: TableSort["dir"];
} & Navigate) {
  const active = sort.orden === column;
  const next: TableSort = {
    orden: column,
    dir: active ? (sort.dir === "asc" ? "desc" : "asc") : firstDirection,
  };
  const Icon = active
    ? sort.dir === "asc"
      ? ArrowUp
      : ArrowDown
    : ArrowUpDown;
  const content = (
    <>
      {label}
      <Icon className="shrink-0" size={14} aria-hidden />
    </>
  );
  const props = {
    className:
      "inline-flex items-center gap-1 py-1 text-left font-semibold underline-offset-4 hover:underline focus-visible:outline-2",
    "aria-label":
      label +
      " · Ordenar " +
      (next.dir === "asc" ? "ascendente" : "descendente"),
  };
  return (
    <TableHeader
      scope="col"
      aria-sort={
        active ? (sort.dir === "asc" ? "ascending" : "descending") : undefined
      }
    >
      {navigation.onSort ? (
        <Button
          variant="custom"
          type="button"
          {...props}
          onClick={() => navigation.onSort(next)}
        >
          {content}
        </Button>
      ) : (
        <Link navigation="next"
          {...props}
          scroll={false}
          href={tableUrl(navigation.base, navigation.filters, next)}
        >
          {content}
        </Link>
      )}
    </TableHeader>
  );
}
export function SortInputs({ sort }: { sort: TableSort }) {
  return (
    <>
      <input type="hidden" name="orden" value={sort.orden} />
      <input type="hidden" name="dir" value={sort.dir} />
    </>
  );
}
