import type { ComponentProps } from "react";

export type DialogProps = ComponentProps<"dialog"> & { variant?: "plain" | "table" };

export type DialogCloseProps = Omit<ComponentProps<"button">, "type" | "children" | "aria-label"> & {
  label: string;
  size?: number;
};
