import { buttons } from "./Controls.styles";

const dashboard =
  "inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-semibold";

export const links = {
  plain: "",
  inline: buttons.text,
  primary: buttons.primary,
  secondary: buttons.secondary,
  compact: buttons.compact,
  square: buttons.square,
  action: dashboard + " border border-line bg-white text-navy hover:bg-mint",
  actionPrimary: dashboard + " bg-navy text-white hover:bg-blue",
  pill: "inline-flex min-h-11 items-center gap-2 rounded-full bg-navy px-5 py-2 text-sm font-bold text-white hover:bg-blue",
};
