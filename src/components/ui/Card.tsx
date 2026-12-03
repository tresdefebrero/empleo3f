import type { ComponentPropsWithoutRef } from "react";

const surface = "rounded-lg border border-line bg-white";

export const cardVariants = {
  plain: "",
  surface,
  raised: surface + " shadow-sm",
  accent:
    "flex flex-col items-start border-t-4 bg-white p-6 text-navy shadow-sm sm:p-9",
  feedback: surface + " grid gap-4 p-5",
  feature:
    "my-4 rounded-[0.6rem] border border-[#b9d7ca] bg-white p-[clamp(1.25rem,4vw,2.4rem)] shadow-[0_3px_16px_#132a3610]",
  confirmation:
    "mx-auto my-12 max-w-xl border-b-4 border-aqua bg-white p-6 shadow-sm sm:p-10",
  panel: "rounded-xl border border-slate-200 bg-white p-5 sm:p-6",
};

const cardPadding = {
  none: "",
  compact: "p-4",
  standard: "p-5",
  spacious: "p-6",
};

export function Card({
  as: Tag = "section",
  variant = "surface",
  padding = "none",
  className,
  ...props
}: ComponentPropsWithoutRef<"section"> & {
  as?: "article" | "aside" | "div" | "main" | "section";
  variant?: keyof typeof cardVariants;
  padding?: keyof typeof cardPadding;
}) {
  const classes = [cardVariants[variant], cardPadding[padding], className]
    .filter(Boolean)
    .join(" ");
  return <Tag {...props} className={classes || undefined} />;
}
