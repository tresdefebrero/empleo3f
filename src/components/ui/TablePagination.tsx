import { paginationClass } from "@/constants/ui/table";
import { ChevronLeft, ChevronRight } from "@/assets/icons";

import { useTranslations } from "next-intl";
import { Button } from "./Controls";
import { Link } from "./Link";

type PaginationProps = {
  page: number;
  pages: number;
  label: string;
  className?: string;
  showCount?: boolean;
} & (
  | {
      href: (page: number) => string;
      navigation?: "next" | "localized";
      onPageChange?: never;
    }
  | { onPageChange: (page: number) => void; href?: never; navigation?: never }
);

export function TablePagination({
  page,
  pages,
  label,
  className = "",
  showCount = true,
  ...props
}: PaginationProps) {
  const t = useTranslations("table");
  if (pages <= 1) return null;

  function control(direction: -1 | 1) {
    const previous = direction === -1;
    const target = page + direction;
    const disabled = target < 1 || target > pages;
    const text = t(previous ? "previous" : "next");

    if (props.onPageChange) {
      const onPageChange = props.onPageChange;
      return (
        <Button
          variant="compact"
          type="button"
          disabled={disabled}
          onClick={() => onPageChange(target)}
        >
          {previous && <ChevronLeft size={15} aria-hidden />}
          {text}
          {!previous && <ChevronRight size={15} aria-hidden />}
        </Button>
      );
    }
    if (disabled) return null;
    return (
      <Link
        navigation={props.navigation}
        variant="inline"
        href={props.href(target)}
      >
        {text}
      </Link>
    );
  }

  return (
    <nav aria-label={label} className={paginationClass + " " + className}>
      {control(-1)}
      {showCount && <span>{t("page", { page, pages })}</span>}
      {control(1)}
    </nav>
  );
}
