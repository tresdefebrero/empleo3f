import type { ComponentProps } from "react";
import {
  dialogBodyClass,
  dialogHeaderClass,
  tableDialogClass,
} from "@/constants/ui/dialog";
import { X } from "@/assets/icons";

import { Button } from "./Controls";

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
