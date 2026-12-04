export type FormStepsProps = {
  label: string;
  steps: readonly string[];
  current: number;
  variant?: "numbered" | "underlined";
};
