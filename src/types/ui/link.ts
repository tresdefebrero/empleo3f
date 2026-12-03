import type { Link as LocalizedLink } from "@/i18n/navigation";
import type NextLink from "next/link";
import type { ComponentProps } from "react";

export type LinkVariant =
  | "plain"
  | "inline"
  | "primary"
  | "secondary"
  | "compact"
  | "square"
  | "share"
  | "guideAction"
  | "whitePill"
  | "contactIcon"
  | "action"
  | "actionPrimary"
  | "pill";

export type LinkProps = (
  | ({ navigation?: "localized" } & ComponentProps<typeof LocalizedLink>)
  | ({ navigation: "next" } & ComponentProps<typeof NextLink>)
  | ({ navigation: "native" } & ComponentProps<"a">)
) & {
  variant?: LinkVariant;
};
