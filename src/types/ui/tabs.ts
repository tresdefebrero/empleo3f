import type { ComponentProps, ReactNode } from "react";

export type TabTarget = { triggerId: string; panelId: string };

export type TabItem<Value extends string> = TabTarget & {
  value: Value;
  label: ReactNode;
};

export type TabsVariant = "standard" | "roomy" | "directory";

export type TabsProps<Value extends string> = {
  label: string;
  items: readonly TabItem<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  variant?: TabsVariant;
  constrained?: boolean;
};

export type TabPanelProps = Omit<ComponentProps<"div">, "id" | "role" | "aria-labelledby"> & {
  tab: TabTarget;
  constrained?: boolean;
};
