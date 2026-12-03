import type { ComponentPropsWithoutRef } from "react";
import { panel } from "@/constants/ui/admin-dashboard";

export function Panel({
  as: Tag = "section",
  className = "",
  ...props
}: ComponentPropsWithoutRef<"section"> & { as?: "section" | "div" }) {
  return <Tag {...props} className={panel + " " + className} />;
}
