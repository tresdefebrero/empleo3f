import type { ReactNode } from "react";

export type FormStepsProps = {
  label: string;
  steps: readonly string[];
  current: number;
  variant?: "numbered" | "underlined" | "progress";
  marker?: (index: number) => ReactNode;
};
