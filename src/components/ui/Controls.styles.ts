import { focus } from "./focus.styles";

const control = `block min-h-[46px] w-full min-w-0 rounded-none border-0 border-b border-[#7c838d] bg-[#f2f2f3] px-[0.8rem] py-[0.65rem] text-base font-normal tracking-normal text-[#202b38] normal-case ${focus}`;
const button = `inline-flex min-h-11 w-fit cursor-pointer items-center justify-center gap-2.5 rounded-full border border-navy px-[1.65rem] py-3 text-center leading-tight font-semibold no-underline disabled:cursor-wait disabled:opacity-65 ${focus}`;
export const primary = `${button} bg-navy text-white`;
export const secondary = `${button} bg-white text-navy`;

export const buttons = {
  primary,
  secondary,
  filled:
    "inline-flex min-h-10 items-center justify-center gap-2 rounded bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-blue disabled:opacity-60 " +
    focus,
  compact:
    "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-md border border-line bg-white px-3 text-sm font-semibold text-navy hover:bg-mint disabled:opacity-50 " +
    focus,
  square:
    "inline-flex size-10 shrink-0 items-center justify-center gap-1.5 rounded-md border border-line bg-white px-2.5 py-1 text-sm font-semibold text-navy hover:bg-mint disabled:opacity-60 " +
    focus,
  text: "text-blue underline underline-offset-[3px] " + focus,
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
