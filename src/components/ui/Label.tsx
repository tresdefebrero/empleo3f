import type { ComponentProps } from "react";
import { labels, statusLabels } from "./Label.styles";

export function Label({
  variant = "plain",
  required,
  className,
  children,
  ...props
}: ComponentProps<"label"> & {
  variant?: keyof typeof labels;
  required?: boolean;
}) {
  const classes = [labels[variant], className].filter(Boolean).join(" ");
  return (
    <label {...props} className={classes || undefined}>
      {children}
      {required && " *"}
    </label>
  );
}

export function Legend({
  variant = "plain",
  className,
  ...props
}: ComponentProps<"legend"> & { variant?: keyof typeof labels }) {
  const classes = [labels[variant], className].filter(Boolean).join(" ");
  return <legend {...props} className={classes || undefined} />;
}

export function StatusLabel({
  variant = "neutral",
  className = "",
  ...props
}: ComponentProps<"span"> & { variant?: keyof typeof statusLabels }) {
  return (
    <span {...props} className={statusLabels[variant] + " " + className} />
  );
}
