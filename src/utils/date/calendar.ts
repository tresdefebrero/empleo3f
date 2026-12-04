import { formatCalendarDate, mondayFirstIndex, parseIsoDate } from "./date-only";

const arrowOffsets = new Map([
  ["ArrowLeft", -1],
  ["ArrowRight", 1],
  ["ArrowUp", -7],
  ["ArrowDown", 7],
]);

export function parseCalendarDate(value?: string) {
  if (!value) return;
  const utc = parseIsoDate(value);
  if (!utc || utc.getUTCFullYear() < 1000) return;

  const date = new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate(), 12);
  if (formatCalendarDate(date) === value) return date;
}

export function clampCalendarDate(date: Date, min?: Date, max?: Date) {
  const year = date.getFullYear();
  if (!Number.isFinite(year) || year < 1000 || year > 9999) return;
  if (min && max && min > max) return date;
  if (min && date < min) return min;
  if (max && date > max) return max;
  return date;
}

export function shiftCalendarMonth(date: Date, months: number) {
  const year = date.getFullYear();
  const month = date.getMonth() + months;
  const last = new Date(year, month + 1, 0, 12).getDate();
  return new Date(year, month, Math.min(date.getDate(), last), 12);
}

export function calendarKeyboardDate(date: Date, key: string, shift: boolean) {
  if (key === "PageUp" || key === "PageDown") {
    return shiftCalendarMonth(date, (key === "PageUp" ? -1 : 1) * (shift ? 12 : 1));
  }
  const weekday = mondayFirstIndex(date.getDay());
  const offset = key === "Home" ? -weekday : key === "End" ? 6 - weekday : arrowOffsets.get(key);
  if (offset === undefined) return;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset, 12);
}

export function calendarMonth(cursor: Date) {
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const offset = mondayFirstIndex(new Date(year, month, 1, 12).getDay());
  const days = Array.from({ length: new Date(year, month + 1, 0, 12).getDate() }, (_, i) =>
    new Date(year, month, i + 1, 12),
  );
  return { month, offset, days };
}
