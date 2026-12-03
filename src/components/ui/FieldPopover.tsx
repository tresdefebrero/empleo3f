import type { ComponentProps } from "react";

export const fieldControlClass =
  "min-h-12 w-full rounded-lg border border-slate-400 bg-white px-3 text-left text-base text-ink disabled:opacity-60";

const popup =
  "absolute top-full left-0 z-30 mt-1 w-full rounded-lg border border-line bg-white p-2 text-ink shadow-lg";

export function FieldPopover({ className = "", ...props }: ComponentProps<"div">) {
  return <div {...props} className={popup + " " + className} />;
}
