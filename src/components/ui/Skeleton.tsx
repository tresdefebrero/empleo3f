import type { ComponentProps } from "react";

export function Skeleton({ className = "", ...props }: ComponentProps<"span">) {
  return <span {...props} aria-hidden="true" className={"block rounded bg-navy/10 " + className} />;
}
