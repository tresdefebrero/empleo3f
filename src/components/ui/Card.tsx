import type { ComponentPropsWithoutRef } from "react";
import { cards } from "@/constants/ui/cards";

export function Card({
  as: Tag = "section",
  variant = "surface",
  className,
  ...props
}: ComponentPropsWithoutRef<"section"> & {
  as?: "article" | "aside" | "div" | "main" | "section";
  variant?: keyof typeof cards;
}) {
  const classes = [cards[variant], className].filter(Boolean).join(" ");
  return <Tag {...props} className={classes || undefined} />;
}
