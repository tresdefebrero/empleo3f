import type { ComponentProps } from "react";
import { forms, toolbarClass } from "@/constants/ui/forms";

export function Form({
  variant = "plain",
  className,
  ...props
}: ComponentProps<"form"> & { variant?: keyof typeof forms }) {
  const classes = [forms[variant], className].filter(Boolean).join(" ");
  return <form {...props} className={classes || undefined} />;
}

export function Toolbar({ className = "", ...props }: ComponentProps<"div">) {
  return <div {...props} className={toolbarClass + " " + className} />;
}
