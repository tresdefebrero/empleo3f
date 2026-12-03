const line = "border-b-4 border-transparent";
const selected = "aria-selected:border-aqua aria-selected:text-navy";

export const lists = {
  standard: "flex flex-wrap gap-x-5 border-b border-line",
  roomy: "mb-6 flex border-b border-line",
  directory: "flex gap-[clamp(1.2rem,3.5vw,3.25rem)]",
};

export const triggers = {
  standard:
    line +
    " py-2 text-sm font-medium aria-selected:border-teal-600 aria-selected:font-bold",
  roomy:
    line +
    " " +
    selected +
    " min-h-14 min-w-0 scroll-mt-20 px-2 py-3 text-xs font-semibold text-slate-600 hover:text-navy sm:px-6 sm:text-base",
  directory:
    line +
    " " +
    selected +
    " px-[0.05rem] pt-[0.98rem] pb-[0.74rem] text-[clamp(0.91rem,1.4vw,1.02rem)] leading-[1.35] font-[550] text-[#496172] aria-selected:font-bold max-[500px]:pt-[0.8rem]",
};

export const navigation = {
  text: {
    list: "flex flex-wrap gap-4",
    active: "font-bold",
    inactive: "text-blue underline underline-offset-[3px]",
  },
  segmented: {
    list: "inline-flex gap-1 rounded-lg border border-line bg-white p-1",
    active: "rounded-md bg-navy px-3 py-1.5 text-sm font-semibold text-white",
    inactive:
      "rounded-md px-3 py-1.5 text-sm font-semibold text-navy hover:bg-mint",
  },
};
