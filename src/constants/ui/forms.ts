import { cards } from "./cards";

export const filterBarClass = "flex min-w-0 flex-wrap items-end gap-4 py-5";
export const filterFieldClass =
  "max-w-full min-w-48 flex-1 max-[600px]:min-w-full";
export const toolbarClass =
  "flex flex-wrap items-center justify-between gap-4 border-b border-[#d4deda] pb-4";

export const forms = {
  plain: "",
  grid: "grid min-w-0 max-w-2xl gap-5",
  filters: filterBarClass,
  feature: cards.feature,
  surface: cards.surface,
  search: "rounded-xl bg-mint p-4 sm:p-6",
};
