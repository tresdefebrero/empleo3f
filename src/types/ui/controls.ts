import type { ComponentProps } from "react";

export type FieldStyle = { variant?: "standard" | "rounded" | "custom" };

export type ChoiceProps = Omit<ComponentProps<"input">, "type">;

export type ButtonVariant = 
  | "primary"
  | "secondary"
  | "filled"
  | "compact"
  | "square"
  | "text"
  | "icon"
  | "share"
  | "tableAction"
  | "filterChip"
  | "custom";

export type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant };

export type InputProps = ComponentProps<"input"> & FieldStyle;

export type TextareaProps = ComponentProps<"textarea"> & FieldStyle;

export type ChoiceInputProps = ChoiceProps & { type?: "checkbox" | "radio" };
