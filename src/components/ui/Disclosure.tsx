import type { DisclosureProps, DisclosureVariant } from "@/types/ui/disclosure";
import { cardVariants } from "./Card";

const variants = {
  plain: { container: "", summary: "cursor-pointer keyboard-focus" },
  text: {
    container: "",
    summary: "cursor-pointer font-semibold text-navy keyboard-focus",
  },
  picker: {
    container: cardVariants.surface + " px-3",
    summary:
      "flex min-h-11 cursor-pointer items-center justify-between text-sm font-medium text-navy keyboard-focus",
  },
  question: {
    container: "",
    summary:
      "keyboard-focus flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold [&::-webkit-details-marker]:hidden",
  },
  guide: {
    container:
      "relative min-w-0 self-start border border-line border-b-[6px] bg-white shadow-[0_3px_12px_#17334c12] open:shadow-md",
    summary:
      "keyboard-focus grid min-h-30 cursor-pointer list-none grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-3 p-5 pb-6 hover:bg-paper sm:grid-cols-[4rem_minmax(0,1fr)_auto] [&::-webkit-details-marker]:hidden",
  },
  community: {
    container: "border-b border-line",
    summary:
      "flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-semibold hover:text-blue [&::-webkit-details-marker]:hidden",
  },
} satisfies Record<DisclosureVariant, { container: string; summary: string }>;

export function Disclosure({
  summary,
  summaryClassName,
  variant = "question",
  className,
  children,
  ...props
}: DisclosureProps) {
  const classes = ["group", variants[variant].container, className]
    .filter(Boolean)
    .join(" ");

  const summaryClasses = [variants[variant].summary, summaryClassName]
    .filter(Boolean)
    .join(" ");

  return (
    <details {...props} className={classes}>
      <summary className={summaryClasses}>{summary}</summary>
      {children}
    </details>
  );
}
