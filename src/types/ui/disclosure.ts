import type { ComponentProps, ReactNode } from "react";

export type DisclosureVariant = "question" | "guide" | "community";

export type DisclosureProps = ComponentProps<"details"> & {
  summary: ReactNode;
  variant?: DisclosureVariant;
};
