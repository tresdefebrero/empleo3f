import type { useDebouncedSearch } from "@/hooks/search/useDebouncedSearch";
import type { InputProps } from "@/types/ui/controls";
import type { RefObject } from "react";

export type ClearSearchProps = {
  label: string;
  onClear: () => void;
};

export type SearchInputProps = Omit<InputProps, "type" | "value" | "onChange" | "ref"> & {
  search: ReturnType<typeof useDebouncedSearch>;
  clearLabel: string;
  inputRef?: RefObject<HTMLInputElement | null>;
};
