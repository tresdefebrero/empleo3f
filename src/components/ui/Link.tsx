import type { ComponentProps } from "react";
import NextLink from "next/link";
import { Link as LocalizedLink } from "@/i18n/navigation";
import { link, primary, secondary } from "../municipal-styles";

const variants = {
  plain: "",
  inline: link,
  primary,
  secondary,
};

type LinkProps = (
  | ({ navigation?: "localized" } & ComponentProps<typeof LocalizedLink>)
  | ({ navigation: "next" } & ComponentProps<typeof NextLink>)
  | ({ navigation: "native" } & ComponentProps<"a">)
) & {
  variant?: keyof typeof variants;
};

export function Link({ variant = "plain", className, ...props }: LinkProps) {
  const classes = [variants[variant], className].filter(Boolean).join(" ");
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
