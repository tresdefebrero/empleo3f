import { sortControlClass } from "@/constants/ui/table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "@/assets/icons";

import { useTranslations } from "next-intl";
import { Button } from "./Controls";
import { TableHeader } from "./DataTable";
import { Link } from "./Link";

type Direction = "asc" | "desc";

type SortableTableHeaderProps = {
  label: string;
  direction?: Direction;
  nextDirection: Direction;
} & (
  | { href: string; navigation?: "next" | "localized"; onSort?: never }
  | { onSort: () => void; href?: never; navigation?: never }
);

export function SortableTableHeader({
  label,
  direction,
  nextDirection,
  ...props
}: SortableTableHeaderProps) {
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
      {props.onSort ? (
        <Button
          variant="custom"
          type="button"
          className={sortControlClass}
          aria-label={ariaLabel}
          onClick={props.onSort}
        >
          {content}
        </Button>
      ) : (
        <Link
          navigation={props.navigation}
          href={props.href}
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
