import type { FormFieldProps, FormGridItemProps, FormGridProps, FormProps, FormVariant, HiddenInputProps } from "@/types/ui/form-layout";
import type { ComponentProps } from "react";

import { cardVariants } from "./Card";

const filterBarClass = "flex min-w-0 flex-wrap items-end gap-4 py-5";
const filterFieldClass = "max-w-full min-w-48 flex-1 max-[600px]:min-w-full";
const toolbarClass =
  "flex flex-wrap items-center justify-between gap-4 border-b border-[#d4deda] pb-4";

const forms = {
  plain: "",
  grid: "grid min-w-0 max-w-2xl gap-5",
  filters: filterBarClass,
  feature: cardVariants.feature,
  surface: cardVariants.surface,
  search: "rounded-xl bg-mint p-4 sm:p-6",
} satisfies Record<FormVariant, string>;

export function Form({
  variant = "plain",
  className,
  ...props
}: FormProps) {
  const classes = [forms[variant], className].filter(Boolean).join(" ");
  return <form {...props} className={classes || undefined} />;
}

export function Toolbar({ className = "", ...props }: ComponentProps<"div">) {
  return <div {...props} className={toolbarClass + " " + className} />;
}

export function FormField({
  variant = "plain",
  className,
  ...props
}: FormFieldProps) {
  const classes = [variant === "filter" && filterFieldClass, className]
    .filter(Boolean)
    .join(" ");
  return <div {...props} className={classes || undefined} />;
}

export function FormGrid({ variant = "fields", className, children, ...props }: FormGridProps) {
  const spacing = variant === "choices" ? "gap-x-4 gap-y-1" : "gap-4";
  return (
    <div {...props} className={["@container/fields min-w-0", className].filter(Boolean).join(" ")}>
      <div className={`grid grid-cols-1 items-start @md/fields:grid-cols-2 [&>*]:min-w-0 ${spacing}`}>
        {children}
      </div>
    </div>
  );
}

export function FormGridItem({ full, className, ...props }: FormGridItemProps) {
  return <div {...props} className={[full && "col-span-full", className].filter(Boolean).join(" ") || undefined} />;
}

export function Fieldset(props: ComponentProps<"fieldset">) {
  return <fieldset {...props} />;
}

export function HiddenInput(props: HiddenInputProps) {
  return <input {...props} type="hidden" />;
}
