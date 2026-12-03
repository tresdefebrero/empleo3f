import type { ComponentProps } from "react";

const control = `block min-h-[46px] w-full min-w-0 rounded-none border-0 border-b border-[#7c838d] bg-[#f2f2f3] px-[0.8rem] py-[0.65rem] text-base font-normal tracking-normal text-[#202b38] normal-case keyboard-focus`;
const button = `inline-flex min-h-11 w-fit cursor-pointer items-center justify-center gap-2.5 rounded-full border border-navy px-[1.65rem] py-3 text-center leading-tight font-semibold no-underline disabled:cursor-wait disabled:opacity-65 keyboard-focus`;
const primary = `${button} bg-navy text-white`;
const secondary = `${button} bg-white text-navy`;

export const buttonVariants = {
  primary,
  secondary,
  filled:
    "inline-flex min-h-10 items-center justify-center gap-2 rounded bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-blue disabled:opacity-60 keyboard-focus",
  compact:
    "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-md border border-line bg-white px-3 text-sm font-semibold text-navy hover:bg-mint disabled:opacity-50 keyboard-focus",
  square:
    "inline-flex size-10 shrink-0 items-center justify-center gap-1.5 rounded-md border border-line bg-white px-2.5 py-1 text-sm font-semibold text-navy hover:bg-mint disabled:opacity-60 keyboard-focus",
  text: "text-blue underline underline-offset-[3px] keyboard-focus",
  icon: "grid size-10 shrink-0 place-items-center rounded-full keyboard-focus",
  share:
    "keyboard-focus inline-flex size-11 items-center justify-center rounded-full text-navy transition-colors hover:bg-white focus-visible:bg-white",
  tableAction:
    "keyboard-focus inline-flex size-10 items-center justify-center rounded-md border border-line bg-white text-navy hover:bg-paper disabled:opacity-50",
  filterChip:
    "keyboard-focus rounded-full border border-transparent bg-aqua px-[0.85rem] py-[0.32rem] text-[0.76rem] leading-[1.45] font-semibold text-[#123f5a] transition-colors duration-150 hover:bg-[#92cde5] aria-pressed:bg-[#215674] aria-pressed:text-white",
  custom: "keyboard-focus",
};

const fields = {
  standard: control,
  rounded:
    "min-h-11 w-full min-w-0 rounded-lg border border-slate-400 bg-white px-3 py-2 text-base font-normal text-ink keyboard-focus",
  custom: "keyboard-focus",
};

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: keyof typeof buttonVariants }) {
  return (
    <button {...props} className={buttonVariants[variant] + " " + className} />
  );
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
      className={"keyboard-focus size-4 shrink-0 accent-navy " + className}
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
        "keyboard-focus " +
        className
      }
    />
  );
}
