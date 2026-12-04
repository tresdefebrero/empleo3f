import type { DateTimeProps } from "@/types/ui/date-time";
import { formatArgentinaDateTime } from "@/utils/date/format";
import { formatSqliteTimestamp, parseStoredTimestamp } from "@/utils/date/sqlite";

export function DateTime({ value, format, ...props }: DateTimeProps) {
  const date = parseStoredTimestamp(value);
  if (!date) return <time {...props}>{value}</time>;

  const label =
    format === "utc" ? formatSqliteTimestamp(date) : formatArgentinaDateTime(date, format);
  return (
    <time {...props} dateTime={date.toISOString()}>
      {label}
    </time>
  );
}
