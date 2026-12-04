import { argentinaTimeZone } from "@/constants/time";
import type { ArgentinaDateTimeStyle } from "@/types/date/format";
import { parseIsoDate } from "./date-only";
import { formatSqliteTimestamp, parseStoredTimestamp } from "./sqlite";

const dateTimeStyles = {
  short: { dateStyle: "short", timeStyle: "short" },
  medium: { dateStyle: "medium", timeStyle: "short" },
  withSeconds: { dateStyle: "short", timeStyle: "medium" },
} satisfies Record<ArgentinaDateTimeStyle, Intl.DateTimeFormatOptions>;

const dateTimes = {
  short: argentinaDateTime("short"),
  medium: argentinaDateTime("medium"),
  withSeconds: argentinaDateTime("withSeconds"),
};

function argentinaDateTime(style: ArgentinaDateTimeStyle) {
  return new Intl.DateTimeFormat("es-AR", {
    ...dateTimeStyles[style],
    timeZone: argentinaTimeZone,
  });
}

const argentinaDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: argentinaTimeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const shortDay = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

const fullCalendarDay = new Intl.DateTimeFormat("es-AR", { dateStyle: "full" });
const monthName = new Intl.DateTimeFormat("es-AR", { month: "long", timeZone: "UTC" });

export const calendarMonthNames = Array.from({ length: 12 }, (_, index) =>
  monthName.format(Date.UTC(2000, index, 1)),
);

export function formatArgentinaDateTime(
  value: Date | number,
  style: ArgentinaDateTimeStyle = "short",
) {
  return dateTimes[style].format(value);
}

export function formatArgentinaDate(value: Date | number) {
  return argentinaDate.format(value);
}

export function formatShortDay(value: string) {
  const date = parseIsoDate(value);
  return date ? shortDay.format(date) : value;
}

export function formatCalendarDayLabel(value: Date) {
  return fullCalendarDay.format(value);
}

export function formatUtcDateTime(value: string) {
  const date = parseStoredTimestamp(value);
  return (date ? formatSqliteTimestamp(date) : value) + " UTC";
}
