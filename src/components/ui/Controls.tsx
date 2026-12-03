import type { ComponentProps } from "react";
import { control, focus, primary, secondary } from "../municipal-styles";

const buttons = {
  primary,
  secondary,
  filled: "inline-flex min-h-10 items-center justify-center gap-2 rounded bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-blue disabled:opacity-60 " + focus,
  compact: "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-md border border-line bg-white px-3 text-sm font-semibold text-navy hover:bg-mint disabled:opacity-50 " + focus,
  icon: "grid size-10 shrink-0 place-items-center rounded-full " + focus,
  custom: focus,
};

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: keyof typeof buttons }) {
  return <button {...props} className={buttons[variant] + " " + className} />;
}

const fields = {
  standard: control,
  rounded: "min-h-11 w-full min-w-0 rounded-lg border border-slate-400 bg-white px-3 py-2 text-base font-normal text-ink " + focus,
  custom: focus,
};

type FieldStyle = { variant?: keyof typeof fields };

export function Input({
  variant = "standard",
  className = "",
  ...props
}: ComponentProps<"input"> & FieldStyle) {
  return <input {...props} className={fields[variant] + " " + className} />;
}

export function Textarea({
  variant = "standard",
  className = "",
  ...props
}: ComponentProps<"textarea"> & FieldStyle) {
  return <textarea {...props} className={fields[variant] + " " + className} />;
}

type ChoiceProps = Omit<ComponentProps<"input">, "type">;

export function ChoiceInput({
  type = "checkbox",
  className = "",
  ...props
}: ChoiceProps & { type?: "checkbox" | "radio" }) {
  return <input {...props} type={type} className={"size-4 shrink-0 accent-navy " + focus + " " + className} />;
}

export function Switch({ className = "", ...props }: ChoiceProps) {
  return (
    <input
      {...props}
      type="checkbox"
      role="switch"
      className={"relative h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-full bg-slate-500 before:absolute before:top-1 before:left-1 before:size-4 before:rounded-full before:bg-white checked:bg-navy checked:before:translate-x-5 motion-safe:transition-colors motion-safe:before:transition-transform " + focus + " " + className}
    />
  );
}
