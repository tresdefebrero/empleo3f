import type { ParagraphProps } from "@/types/ui/typography";
import type { ComponentProps } from "react";

export type FormVariant = "plain" | "grid" | "filters" | "feature" | "surface" | "search";

export type FormProps = ComponentProps<"form"> & { variant?: FormVariant };

export type FormFieldProps = ComponentProps<"div"> & { variant?: "plain" | "filter" };

export type FormGridProps = ComponentProps<"div"> & { variant?: "fields" | "choices" };

export type FormGridItemProps = ComponentProps<"div"> & { full?: boolean };

export type HiddenInputProps = Omit<ComponentProps<"input">, "type">;

export type FormErrorMessageProps = Omit<ParagraphProps, "children" | "role" | "tone"> & {
  message?: string | null;
};
