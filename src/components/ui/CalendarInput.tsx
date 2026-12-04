"use client";

import { CalendarDays, ChevronLeft, ChevronRight } from "@/assets/icons";
import { calendarMonthNames, formatCalendarDayLabel } from "@/utils/date/format";
import { useCalendarInput } from "@/hooks/forms/useCalendarInput";
import type { CalendarInputProps } from "@/types/ui/calendar-input";
import { formatCalendarDate } from "@/utils/date/date-only";
import { useTranslations } from "next-intl";
import { Button, Input } from "./Controls";
import { FieldPopover, fieldControlClass } from "./FieldPopover";
import { Label } from "./Label";

const iconButton =
  "inline-flex size-10 shrink-0 items-center justify-center rounded-md text-navy hover:bg-mint";

export function CalendarInput(props: CalendarInputProps) {
  const t = useTranslations("controls");
  const { id, name, label, required, disabled, min, max } = props;
  const calendarId = id + "-calendar";
  const {
    month,
    offset,
    days,
    activeDay,
    open,
    opener,
    dayRef,
    container,
    value,
    setValue,
    yearText,
    toggle,
    adjustMonth,
    changeYear,
    resetYear,
    choose,
    canChoose,
    key,
    handleEscape,
  } = useCalendarInput(props);

  return (
    <div ref={container} lang="es-AR">
      <Label variant="control" htmlFor={id} required={required}>
        {label}
      </Label>
      <div className="relative">
        <Input
          variant="custom"
          id={id}
          type="date"
          min={min}
          max={max}
          name={name}
          required={required}
          disabled={disabled}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          aria-describedby={props["aria-describedby"]}
          className={
            fieldControlClass + " pr-12 [&::-webkit-calendar-picker-indicator]:hidden"
          }
        />
        <Button
          variant="custom"
          ref={opener}
          type="button"
          disabled={disabled}
          className={iconButton + " absolute top-1/2 right-1 -translate-y-1/2"}
          aria-label={t("openCalendar", { label })}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? calendarId : undefined}
          onClick={toggle}
        >
          <CalendarDays size={20} />
        </Button>
        {open && (
          <FieldPopover
            id={calendarId}
            role="dialog"
            aria-label={t("chooseDate", { label })}
            className="max-w-80"
            onKeyDown={handleEscape}
          >
            <div className="flex items-center justify-between gap-1">
              <Button
                variant="custom"
                type="button"
                className={iconButton}
                aria-label={t("previousMonth")}
                onClick={() => adjustMonth(-1)}
              >
                <ChevronLeft size={18} />
              </Button>
              <select
                aria-label={t("month")}
                className="min-w-0 flex-1 rounded border border-line p-1 text-sm capitalize"
                value={month}
                onChange={(event) =>
                  adjustMonth(Number(event.target.value) - month)
                }
              >
                {calendarMonthNames.map((name, i) => (
                  <option key={name} value={i}>
                    {name}
                  </option>
                ))}
              </select>
              <Input
                variant="custom"
                aria-label={t("year")}
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={yearText}
                className="w-14 rounded border border-line p-1 text-sm"
                onBlur={resetYear}
                onChange={(event) => changeYear(event.target.value)}
              />
              <Button
                variant="custom"
                type="button"
                className={iconButton}
                aria-label={t("nextMonth")}
                onClick={() => adjustMonth(1)}
              >
                <ChevronRight size={18} />
              </Button>
            </div>
            <div className="mt-2 grid grid-cols-7 text-center text-sm">
              {["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"].map((d) => (
                <span
                  aria-hidden
                  key={d}
                  className="py-1 text-xs text-slate-600"
                >
                  {d}
                </span>
              ))}
              {Array.from({ length: offset }, (_, i) => (
                <span key={"blank" + i} />
              ))}
              {days.map((date) => {
                const day = date.getDate();
                const current = day === activeDay;
                return (
                  <Button
                    variant="custom"
                    key={day}
                    type="button"
                    ref={current ? dayRef : undefined}
                    disabled={!canChoose(date)}
                    tabIndex={current ? 0 : -1}
                    aria-label={formatCalendarDayLabel(date)}
                    aria-pressed={value === formatCalendarDate(date)}
                    className="min-h-9 rounded disabled:text-slate-400 enabled:hover:bg-mint aria-pressed:bg-navy aria-pressed:text-white"
                    onKeyDown={key}
                    onClick={() => choose(date)}
                  >
                    {day}
                  </Button>
                );
              })}
            </div>
          </FieldPopover>
        )}
      </div>
    </div>
  );
}
