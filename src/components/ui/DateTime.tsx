import type { DateTimeProps } from "@/types/ui/date-time";
import { formatArgentinaDateTime } from "@/utils/date/format";
import { formatSqliteTimestamp, parseStoredTimestamp } from "@/utils/date/sqlite";

export function DateTime({ value, format, ...props }: DateTimeProps) {
  const date =
    typeof value === "string" ? parseStoredTimestamp(value) : new Date(value);
  if (!date || Number.isNaN(date.valueOf()))
    return <time {...props}>{value}</time>;

  const label =
    format === "utc" ? formatSqliteTimestamp(date) : formatArgentinaDateTime(date, format);
  return (
    <time {...props} dateTime={date.toISOString()}>
      {label}
    </time>
  );
}
