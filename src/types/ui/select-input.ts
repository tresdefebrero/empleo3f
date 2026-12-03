import type { FieldInputProps } from "./field";

export type SelectOption = { value: string; label: string };

export type SelectInputProps = Omit<FieldInputProps, "id"> & {
  id?: string;
  className?: string;
  options: readonly (string | SelectOption)[];
  autocomplete?: boolean;
  variant?: "field" | "filter" | "search" | "toolbar";
  placeholder?: string;
};
