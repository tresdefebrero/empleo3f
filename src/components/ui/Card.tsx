import type { CardPadding, CardProps, CardVariant } from "@/types/ui/card";

const outline = "border border-line";
const roundedOutline = "rounded-lg " + outline;
const surface = roundedOutline + " bg-white";

export const cardVariants = {
  plain: "",
  surface,
  raised: surface + " shadow-sm",
  clipped: "overflow-hidden rounded-xl " + outline + " bg-white",
  tinted: roundedOutline + " bg-mint",
  floating:
    "overflow-hidden rounded-[0.65rem] border border-[#b3d6c8] bg-white text-navy shadow-[0_12px_52px_rgba(9,34,47,0.23)]",
  accent:
    "flex flex-col items-start border-t-4 bg-white p-6 text-navy shadow-sm sm:p-9",
  feedback: surface + " grid gap-4 p-5",
  feature:
    "my-4 rounded-[0.6rem] border border-[#b9d7ca] bg-white p-[clamp(1.25rem,4vw,2.4rem)] shadow-[0_3px_16px_#132a3610]",
  confirmation:
    "mx-auto my-12 max-w-xl border-b-4 border-aqua bg-white p-6 shadow-sm sm:p-10",
  panel: "rounded-xl border border-slate-200 bg-white p-5 sm:p-6",
} satisfies Record<CardVariant, string>;

const cardPadding = {
  none: "",
  compact: "p-4",
  standard: "p-5",
  spacious: "p-6",
} satisfies Record<CardPadding, string>;

export function Card({
  as: Tag = "section",
  variant = "surface",
  padding = "none",
  className,
  ...props
}: CardProps) {
  const classes = [cardVariants[variant], cardPadding[padding], className]
    .filter(Boolean)
    .join(" ");
  return <Tag {...props} className={classes || undefined} />;
}
