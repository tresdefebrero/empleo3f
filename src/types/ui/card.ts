import type { ComponentPropsWithoutRef } from "react";

export type CardVariant = 
  | "plain"
  | "surface"
  | "raised"
  | "accent"
  | "feedback"
  | "feature"
  | "confirmation"
  | "panel";

export type CardPadding = "none" | "compact" | "standard" | "spacious";

export type CardProps = ComponentPropsWithoutRef<"section"> & {
  as?: "article" | "aside" | "div" | "main" | "section";
  variant?: CardVariant;
  padding?: CardPadding;
};
