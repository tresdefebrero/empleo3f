import type { ReactNode } from "react";

export type FilterSearchFormProps = {
  action: string;
  initialQuery: string;
  label: string;
  placeholder: string;
  children: ReactNode;
};
