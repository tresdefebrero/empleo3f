import type { ComponentProps, ReactNode } from "react";
import {
  dataTableClass,
  tableCaptionClass,
  tableCellClass,
  tableFrameClass,
  tableHeadClass,
} from "@/constants/ui/table";

export function DataTable({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div
      className={tableFrameClass}
      role="region"
      aria-label={label}
      tabIndex={0}
    >
      <table className={dataTableClass}>{children}</table>
    </div>
  );
}

export function TableHead({
  tone = "strong",
  className = "",
  ...props
}: ComponentProps<"thead"> & { tone?: "strong" | "plain" }) {
  return (
    <thead
      {...props}
      className={(tone === "strong" ? tableHeadClass + " " : "") + className}
    />
  );
}

export function TableRow(props: ComponentProps<"tr">) {
  return <tr {...props} />;
}

export function TableCell({ className = "", ...props }: ComponentProps<"td">) {
  return <td {...props} className={tableCellClass + " " + className} />;
}

export function TableHeader({
  className = "",
  ...props
}: ComponentProps<"th">) {
  return <th {...props} className={tableCellClass + " " + className} />;
}

export function TableEmptyRow({
  columns,
  children,
}: {
  columns: number;
  children: ReactNode;
}) {
  return (
    <TableRow>
      <TableCell colSpan={columns}>{children}</TableCell>
    </TableRow>
  );
}

export function TableCaption({
  hiddenLabel,
  className = "",
  ...props
}: ComponentProps<"caption"> & { hiddenLabel?: boolean }) {
  return (
    <caption
      {...props}
      className={
        (hiddenLabel ? "sr-only" : tableCaptionClass) + " " + className
      }
    />
  );
}
