import type { ReactElement } from "react";

export type ActionTooltipProps = {
  label: string;
  children: ReactElement<{ "aria-label"?: string }>;
};
