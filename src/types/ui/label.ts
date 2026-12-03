import type { ComponentProps } from "react";

export type LabelVariant = 
  | "plain"
  | "field"
  | "control"
  | "muted"
  | "hidden"
  | "emphasized"
  | "uppercase"
  | "application"
  | "choice"
  | "choiceRow"
  | "option"
  | "pill";

export type LabelProps = ComponentProps<"label"> & {
  variant?: LabelVariant;
  required?: boolean;
};

export type LegendProps = ComponentProps<"legend"> & { variant?: LabelVariant };

export type StatusLabelVariant = "outline" | "neutral" | "highlight";

export type StatusLabelProps = ComponentProps<"span"> & { variant?: StatusLabelVariant };
