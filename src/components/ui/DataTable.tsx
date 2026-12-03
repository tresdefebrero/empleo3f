import type { ComponentProps, ReactNode } from "react";

const tableFrame =
  "max-w-full overflow-x-auto rounded-[0.4rem] border border-[#bdcec7] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#26829c]";
const table =
  "w-full border-collapse text-left text-[0.93rem] max-[600px]:min-w-[37rem]";

export function DataTable({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div
      className={tableFrame + " bg-white"}
      role="region"
      aria-label={label}
      tabIndex={0}
    >
      <table
        className={
          table +
          " [&>tbody>tr:hover]:bg-mint [&>tbody>tr:focus-within]:bg-mint motion-safe:[&>tbody>tr]:transition-colors"
        }
      >
        {children}
      </table>
    </div>
  );
}

const cell = "border-b border-line px-[0.85rem] py-[0.7rem] align-top";

export function TableCell({ className = "", ...props }: ComponentProps<"td">) {
  return <td {...props} className={cell + " " + className} />;
}

export function TableHeader({ className = "", ...props }: ComponentProps<"th">) {
  return <th {...props} className={cell + " " + className} />;
}

export function TableCaption({ hiddenLabel, className = "", ...props }: ComponentProps<"caption"> & { hiddenLabel?: boolean }) {
  return (
    <caption
      {...props}
      className={(hiddenLabel ? "sr-only" : "caption-top bg-paper px-4 py-[0.65rem] text-left font-[650]") + " " + className}
    />
  );
}
