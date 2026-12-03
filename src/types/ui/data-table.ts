import type { ComponentProps, ReactNode } from "react";

export type DataTableProps = {
  label: string;
  children: ReactNode;
};

export type TableHeadProps = ComponentProps<"thead"> & { tone?: "strong" | "plain" };

export type TableEmptyRowProps = {
  columns: number;
  children: ReactNode;
};

export type TableCaptionProps = ComponentProps<"caption"> & { hiddenLabel?: boolean };
