import type { ReactNode } from "react";

export type TabNavigationVariant = "text" | "segmented";

export type TabNavigationProps = {
  label: string;
  items: readonly {
    value: string;
    label: ReactNode;
    href: string;
  }[];
  current: string;
  className?: string;
  variant?: TabNavigationVariant;
};
