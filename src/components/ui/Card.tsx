import type { ComponentPropsWithoutRef } from "react";
import { cardPadding, cards } from "./Card.styles";

export function Card({
  as: Tag = "section",
  variant = "surface",
  padding = "none",
  className,
  ...props
}: ComponentPropsWithoutRef<"section"> & {
  as?: "article" | "aside" | "div" | "main" | "section";
  variant?: keyof typeof cards;
  padding?: keyof typeof cardPadding;
}) {
  const classes = [cards[variant], cardPadding[padding], className]
    .filter(Boolean)
    .join(" ");
  return <Tag {...props} className={classes || undefined} />;
}
