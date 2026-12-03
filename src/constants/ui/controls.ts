import { control, focus, link, primary, secondary } from "./municipal";

export const buttons = {
  primary,
  secondary,
  filled:
    "inline-flex min-h-10 items-center justify-center gap-2 rounded bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-blue disabled:opacity-60 " +
    focus,
  compact:
    "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-md border border-line bg-white px-3 text-sm font-semibold text-navy hover:bg-mint disabled:opacity-50 " +
    focus,
  icon: "grid size-10 shrink-0 place-items-center rounded-full " + focus,
  custom: focus,
};

export const fields = {
  standard: control,
  rounded:
    "min-h-11 w-full min-w-0 rounded-lg border border-slate-400 bg-white px-3 py-2 text-base font-normal text-ink " +
    focus,
  custom: focus,
};

export const variants = {
  plain: "",
  inline: link,
  primary,
  secondary,
};
