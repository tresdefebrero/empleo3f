import type { ComponentProps, ReactNode } from "react";

export type DisclosureVariant =
  | "plain"
  | "question"
  | "guide"
  | "community"
  | "text"
  | "picker";

export type DisclosureProps = ComponentProps<"details"> & {
  summary: ReactNode;
  summaryClassName?: string;
  variant?: DisclosureVariant;
};
