import type { ComponentProps } from "react";

const labels = {
  plain: "",
  field: "block text-sm font-semibold text-navy",
  control: "mb-1.5 block text-sm font-semibold text-navy",
  muted: "text-sm text-navy",
  hidden: "sr-only",
  emphasized: "font-semibold",
  uppercase:
    "grid gap-[0.45rem] text-[0.78rem] leading-[1.45] font-[650] tracking-[0.045em] text-[#545963] uppercase",
  application:
    "grid gap-2 text-xs font-semibold tracking-wide text-slate-700 uppercase",
  choice:
    "my-[0.4rem] flex items-center gap-[0.65rem] font-[550] max-[600px]:min-h-[38px]",
  choiceRow: "flex min-h-10 items-center gap-3 text-sm",
  option:
    "flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm has-checked:border-navy has-checked:bg-mint focus-within:outline-2 focus-within:outline-navy",
  pill: "flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-medium text-navy has-checked:border-navy has-checked:bg-mint",
};

const statusLabels = {
  outline:
    "inline-flex min-h-7 items-center gap-1 rounded-full border border-[#669b93] px-3 text-xs font-medium",
  neutral:
    "shrink-0 rounded-full bg-paper px-2.5 py-1.5 text-xs font-semibold text-navy sm:text-sm",
  highlight:
    "inline-flex rounded-full bg-mint px-2 py-1 text-xs font-semibold text-navy",
};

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
