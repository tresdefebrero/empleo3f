import type { ComponentProps } from "react";
import { X } from "@/assets/icons";

import { Button } from "./Controls";

const tableDialogClass =
  "fixed inset-0 m-auto flex-col overflow-hidden rounded-xl border border-line bg-white p-0 text-ink shadow-2xl backdrop:bg-navy/45 open:flex";

const dialogHeaderClass =
  "flex shrink-0 items-start justify-between gap-3 border-b border-line bg-mint p-4 sm:p-5";

const dialogBodyClass = "min-h-0 overflow-y-auto overscroll-contain";

export function Dialog({
  variant = "plain",
  className = "",
  ...props
}: ComponentProps<"dialog"> & { variant?: "plain" | "table" }) {
  return (
    <dialog
      {...props}
      className={
        (variant === "table" ? tableDialogClass + " " : "") + className
      }
    />
  );
}

export function DialogHeader({
  className = "",
  ...props
}: ComponentProps<"header">) {
  return <header {...props} className={dialogHeaderClass + " " + className} />;
}

export function DialogBody({
  className = "",
  ...props
}: ComponentProps<"div">) {
  return <div {...props} className={dialogBodyClass + " " + className} />;
}

export function DialogClose({
  label,
  size = 20,
  ...props
}: Omit<ComponentProps<"button">, "type" | "children" | "aria-label"> & {
  label: string;
  size?: number;
}) {
  return (
    <Button {...props} variant="icon" type="button" aria-label={label}>
      <X size={size} aria-hidden />
    </Button>
  );
}
