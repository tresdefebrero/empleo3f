import type { LinkProps, LinkVariant } from "@/types/ui/link";
import type { ComponentProps } from "react";
import NextLink from "next/link";
import { Link as LocalizedLink } from "@/i18n/navigation";

import { buttonVariants } from "./Controls";

const dashboard =
  "inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-semibold";

const links = {
  plain: "",
  inline: buttonVariants.text,
  primary: buttonVariants.primary,
  secondary: buttonVariants.secondary,
  compact: buttonVariants.compact,
  square: buttonVariants.square,
  share: buttonVariants.share,
  guideAction:
    "keyboard-focus inline-flex min-h-10 items-center gap-2 bg-navy px-4 py-2 text-sm font-semibold text-white hover:underline",
  whitePill:
    "keyboard-focus inline-flex min-h-11 items-center rounded-full bg-white px-5 py-2 font-semibold text-navy hover:bg-mint",
  contactIcon:
    "inline-flex size-12 items-center justify-center rounded-full border border-white/60 text-white transition-colors hover:bg-white hover:text-navy focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4",
  action: dashboard + " border border-line bg-white text-navy hover:bg-mint",
  actionPrimary: dashboard + " bg-navy text-white hover:bg-blue",
  pill: "inline-flex min-h-11 items-center gap-2 rounded-full bg-navy px-5 py-2 text-sm font-bold text-white hover:bg-blue",
} satisfies Record<LinkVariant, string>;

export function Link({ variant = "plain", className, ...props }: LinkProps) {
  const classes = [links[variant], className].filter(Boolean).join(" ");
  if (props.navigation === "native") {
    const { navigation, ...anchor } = props;
    return <a {...anchor} className={classes || undefined} />;
  }
  if (props.navigation === "next") {
    const { navigation, ...anchor } = props;
    return <NextLink {...anchor} className={classes || undefined} />;
  }
  const { navigation, ...anchor } = props;
  return <LocalizedLink {...anchor} className={classes || undefined} />;
}
