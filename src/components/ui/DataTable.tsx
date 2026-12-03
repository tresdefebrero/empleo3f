import type { ComponentProps, ReactNode } from "react";

const tableFrameClass =
  "max-w-full overflow-x-auto rounded-[0.4rem] border border-[#bdcec7] bg-white keyboard-focus";

const dataTableClass =
  "w-full border-collapse text-left text-[0.93rem] max-[600px]:min-w-[37rem] [&>tbody>tr:hover]:bg-mint [&>tbody>tr:focus-within]:bg-mint motion-safe:[&>tbody>tr]:transition-colors";

const tableCellClass =
  "border-b border-line px-[0.85rem] py-[0.7rem] align-top";
const tableHeadClass = "bg-navy text-white";
const tableCaptionClass =
  "caption-top bg-paper px-4 py-[0.65rem] text-left font-[650]";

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
