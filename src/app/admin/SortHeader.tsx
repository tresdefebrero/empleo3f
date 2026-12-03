import { SortableTableHeader } from "@/components/ui/SortableTableHeader";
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
  const props = {
    label,
    direction: active ? sort.dir : undefined,
    nextDirection: next.dir,
  };
  if (navigation.onSort) {
    const onSort = navigation.onSort;
    return <SortableTableHeader {...props} onSort={() => onSort(next)} />;
  }
  return (
    <SortableTableHeader
      {...props}
      navigation="next"
      href={tableUrl(navigation.base, navigation.filters, next)}
    />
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
