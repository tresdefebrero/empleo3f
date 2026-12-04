"use client";

import type { CalendarInputProps } from "@/types/ui/calendar-input";
import {
  calendarKeyboardDate,
  calendarMonth,
  clampCalendarDate,
  parseCalendarDate,
  shiftCalendarMonth,
} from "@/utils/date/calendar";
import { formatCalendarDate } from "@/utils/date/date-only";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useDisclosure } from "./useDisclosure";
import { useInput } from "./useInput";

export function useCalendarInput(props: CalendarInputProps) {
  const [value, setValue] = useInput(props);
  const { open, setOpen, container } = useDisclosure();
  const opener = useRef<HTMLButtonElement>(null);
  const [cursor, setCursor] = useState(() => new Date());
  const [yearText, setYearText] = useState(() => String(cursor.getFullYear()));
  const dayRef = useRef<HTMLButtonElement>(null);
  const requestDayFocus = useRef(false);
  const min = parseCalendarDate(props.min);
  const max = parseCalendarDate(props.max);

  useEffect(() => {
    if (props.disabled) setOpen(false);
  }, [props.disabled, setOpen]);

  useEffect(() => {
    if (open && requestDayFocus.current) {
      dayRef.current?.focus();
      requestDayFocus.current = false;
    }
  }, [open, cursor]);

  function move(date: Date, focus = false) {
    const next = clampCalendarDate(date, min, max);
    if (!next) return;
    requestDayFocus.current = focus;
    setCursor(next);
    setYearText(String(next.getFullYear()));
  }

  function adjustMonth(delta: number) {
    move(shiftCalendarMonth(cursor, delta));
  }

  function toggle() {
    if (open) {
      setOpen(false);
      return;
    }
    move(parseCalendarDate(value) ?? new Date(), true);
    setOpen(true);
  }

  function close() {
    setOpen(false);
    opener.current?.focus();
  }

  function key(event: KeyboardEvent) {
    const next = calendarKeyboardDate(cursor, event.key, event.shiftKey);
    if (!next) return;
    event.preventDefault();
    move(next, true);
  }

  function handleEscape(event: KeyboardEvent) {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    close();
  }

  function changeYear(value: string) {
    const text = value.replace(/\D/g, "");
    setYearText(text);
    if (text.length === 4 && Number(text) >= 1000)
      adjustMonth((Number(text) - cursor.getFullYear()) * 12);
  }

  function canChoose(date: Date) {
    return !props.disabled && !(min && date < min) && !(max && date > max);
  }

  function choose(date: Date) {
    if (!canChoose(date)) return;
    setValue(formatCalendarDate(date));
    close();
  }

  return {
    ...calendarMonth(cursor),
    activeDay: cursor.getDate(),
    open: open && !props.disabled,
    opener,
    dayRef,
    container,
    value,
    setValue,
    yearText,
    toggle,
    adjustMonth,
    changeYear,
    resetYear: () => setYearText(String(cursor.getFullYear())),
    choose,
    canChoose,
    key,
    handleEscape,
  };
}
