import type { ComponentProps } from "react";

export type ContainerElement =
  | ({ as?: "div" } & ComponentProps<"div">)
  | ({ as: "main" } & ComponentProps<"main">)
  | ({ as: "section" } & ComponentProps<"section">)
  | ({ as: "p" } & ComponentProps<"p">);

export type PageContainerVariant = "page" | "feature" | "message" | "featurePage" | "centered";

export type PageContainerProps = ContainerElement & {
  constrained?: boolean;
  variant?: PageContainerVariant;
};
