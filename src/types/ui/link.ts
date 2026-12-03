import type { Link as LocalizedLink } from "@/i18n/navigation";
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
  | ({ navigation: "native" } & ComponentProps<"a">)
) & {
  variant?: LinkVariant;
};
