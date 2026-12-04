import type { ArgentinaDateTimeStyle } from "@/types/date/format";
import type { ComponentProps } from "react";

export type DateTimeProps = Omit<ComponentProps<"time">, "children" | "dateTime"> & {
  value: string | number;
  format?: ArgentinaDateTimeStyle | "utc";
};
