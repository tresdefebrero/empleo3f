import assert from "node:assert/strict";
import test from "node:test";
import { formatCalendarDate } from "../src/utils/date/date-only";
import {
  calendarKeyboardDate,
  calendarMonth,
  clampCalendarDate,
  parseCalendarDate,
  shiftCalendarMonth,
} from "@/utils/date/calendar";

test("el calendario usa fechas locales válidas y descarta límites inválidos", () => {
  const leapDay = parseCalendarDate("2024-02-29")!;
  assert.equal(formatCalendarDate(leapDay), "2024-02-29");
  assert.equal(parseCalendarDate("2025-02-29"), undefined);
  assert.equal(parseCalendarDate("2024-13-02"), undefined);
  assert.equal(parseCalendarDate("2024-2-09"), undefined);
  assert.equal(clampCalendarDate(new Date(NaN)), undefined);
  assert.equal(clampCalendarDate(leapDay, parseCalendarDate("inválido")), leapDay);

  const min = parseCalendarDate("2024-02-10")!;
  const max = parseCalendarDate("2024-02-20")!;
  assert.equal(clampCalendarDate(parseCalendarDate("2024-02-01")!, min, max), min);
  assert.equal(clampCalendarDate(leapDay, min, max), max);
});

test("los saltos de mes y de teclado conservan el último día válido", () => {
  const january = parseCalendarDate("2024-01-31")!;
  const leapDay = shiftCalendarMonth(january, 1);
  assert.equal(formatCalendarDate(leapDay), "2024-02-29");
  assert.equal(calendarMonth(leapDay).days.length, 29);
  assert.equal(calendarMonth(leapDay).offset, 3);
  assert.equal(formatCalendarDate(calendarKeyboardDate(leapDay, "Home", false)!), "2024-02-26");
  assert.equal(formatCalendarDate(calendarKeyboardDate(leapDay, "End", false)!), "2024-03-03");
  assert.equal(formatCalendarDate(calendarKeyboardDate(leapDay, "PageDown", true)!), "2025-02-28");
  assert.equal(calendarKeyboardDate(leapDay, "Escape", false), undefined);
});
