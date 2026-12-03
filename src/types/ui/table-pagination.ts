export type PaginationProps = {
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
