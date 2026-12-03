import { buttons, fields } from "@/constants/ui/controls";
import { focus } from "@/constants/ui/municipal";

import type { ComponentProps } from "react";

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: keyof typeof buttons }) {
  return <button {...props} className={buttons[variant] + " " + className} />;
}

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
  return (
    <input
      {...props}
      type={type}
      className={"size-4 shrink-0 accent-navy " + focus + " " + className}
    />
  );
}

export function Switch({ className = "", ...props }: ChoiceProps) {
  return (
    <input
      {...props}
      type="checkbox"
      role="switch"
      className={
        "relative h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-full bg-slate-500 before:absolute before:top-1 before:left-1 before:size-4 before:rounded-full before:bg-white checked:bg-navy checked:before:translate-x-5 motion-safe:transition-colors motion-safe:before:transition-transform " +
        focus +
        " " +
        className
      }
    />
  );
}
