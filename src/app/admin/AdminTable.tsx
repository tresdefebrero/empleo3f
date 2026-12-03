import type { ReactNode } from "react";
import { table, tableFrame } from "./styles";

export function AdminTable({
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
