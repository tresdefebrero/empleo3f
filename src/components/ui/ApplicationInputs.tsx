"use client";
import { Paragraph } from "@/components/ui/Typography";
import { useTranslations } from "next-intl";
import { Button, Input } from "@/components/ui/Controls";

import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "@/assets/icons";
import { ClearSearch, useDebouncedSearch } from "./search";
import { useId, useEffect, useRef, useState, type KeyboardEvent } from "react";

type InputProps = {
  id: string;
  name?: string;
  label: string;
  required?: boolean;
  disabled?: boolean;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  "aria-describedby"?: string;
};

const field =
  "min-h-12 w-full rounded-lg border border-slate-400 bg-white px-3 text-left text-base text-ink disabled:opacity-60";
const popup =
  "absolute top-full left-0 z-30 mt-1 w-full rounded-lg border border-line bg-white p-2 text-ink shadow-lg";
const labelStyle = "mb-1.5 block text-sm font-semibold text-navy";
const iconButton =
  "inline-flex size-10 shrink-0 items-center justify-center rounded-md text-navy hover:bg-mint";
function useInput(
  props: Pick<InputProps, "value" | "defaultValue" | "onChange">,
) {
  const [local, setLocal] = useState(props.defaultValue ?? "");
  return [
    props.value ?? local,
    (next: string) => {
      setLocal(next);
      props.onChange?.(next);
    },
  ] as const;
}

function useDisclosure() {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => {
      if (
        event.target instanceof Node &&
        !container.current?.contains(event.target)
      )
        setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);
  return { open, setOpen, container };
}

const folding = (value: string) =>
  value.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("es-AR");
export type SelectOption = { value: string; label: string };

export function SelectInput(
  props: Omit<InputProps, "id"> & {
    id?: string;
    className?: string;
    options: readonly (string | SelectOption)[];
    autocomplete?: boolean;
    variant?: "field" | "search" | "toolbar";
    placeholder?: string;
  },
) {
  const t = useTranslations("controls");
  const generatedId = useId();
  const id = props.id ?? generatedId;
  const {
    name,
    label,
    options: rawOptions,
    required,
    disabled,
    autocomplete,
    variant = "field",
    placeholder = t("selectPlaceholder"),
  } = props;
  const options = rawOptions.map((option) =>
    typeof option === "string" ? { value: option, label: option } : option,
  );
  const [value, setValue] = useInput(props);
  const selectedLabel =
    options.find((option) => option.value === value)?.label ?? value;
  const { open, setOpen, container } = useDisclosure();
  const [query, setQuery] = useState("");
  const search = useDebouncedSearch("", setQuery);
  const [index, setIndex] = useState(0);
  const [invalid, setInvalid] = useState(false);
  const trigger = useRef<HTMLInputElement | HTMLButtonElement | null>(null);
  const native = useRef<HTMLSelectElement>(null);
  const filtered = options.filter((option) =>
    folding(option.label).includes(folding(query)),
  );
  const active = Math.max(0, Math.min(index, filtered.length - 1));
  const listId = id + "-options";

  function show() {
    search.flush("");
    setIndex(
      Math.max(
        0,
        options.findIndex((option) => option.value === value),
      ),
    );
    setOpen(true);
  }
  function select(option: string) {
    if (native.current) {
      native.current.value = option;
      native.current.dispatchEvent(new Event("change", { bubbles: true }));
    }
    search.flush("");
    setInvalid(false);
    setOpen(false);
    trigger.current?.focus();
  }
  function key(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      return;
    }
    if (event.key === "Tab") {
      setOpen(false);
      return;
    }
    if (event.key === "Enter" || (!autocomplete && event.key === " ")) {
      event.preventDefault();
      if (!open) show();
      else {
        const choices =
          autocomplete && search.value !== query
            ? options.filter((o) =>
                folding(o.label).includes(folding(search.value)),
              )
            : filtered;
        const choice =
          choices[Math.max(0, Math.min(index, choices.length - 1))];
        if (choice !== undefined) select(choice.value);
      }
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    if (!open && autocomplete && (event.key === "Home" || event.key === "End"))
      return;
    event.preventDefault();
    if (!open) {
      show();
      return;
    }
    if (event.key === "Home") setIndex(0);
    else if (event.key === "End") setIndex(filtered.length - 1);
    else
      setIndex(
        Math.max(
          0,
          Math.min(
            filtered.length - 1,
            active + (event.key === "ArrowDown" ? 1 : -1),
          ),
        ),
      );
  }
  useEffect(() => {
    if (open)
      document
        .getElementById(listId + "-" + active)
        ?.scrollIntoView({ block: "nearest" });
  }, [open, active, listId]);
  const common = {
    id,
    role: "combobox",
    disabled,
    "aria-expanded": open,
    "aria-controls": listId,
    "aria-labelledby": id + "-label",
    "aria-invalid": invalid || undefined,
    "aria-required": required,
    "aria-describedby":
      [props["aria-describedby"], invalid ? id + "-error" : ""]
        .filter(Boolean)
        .join(" ") || undefined,
    "aria-activedescendant":
      open && filtered.length ? listId + "-" + active : undefined,
    onKeyDown: key,
    className:
      variant === "search"
        ? "h-12 w-full min-w-0 truncate border-0 bg-transparent pr-5 pl-7 text-[0.8125rem] font-medium text-navy placeholder:text-navy sm:pr-8 sm:pl-10 sm:text-base"
        : variant === "toolbar"
          ? "min-h-10 w-full rounded border border-line bg-white py-1 pr-9 pl-3 text-left text-sm font-medium text-navy"
          : field + " pr-10",
  };
  return (
    <div
      ref={container}
      className={[
        props.className,
        variant === "toolbar" && "flex items-center gap-2",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <label
        className={
          variant === "search"
            ? "sr-only"
            : variant === "toolbar"
              ? "text-sm text-navy"
              : labelStyle
        }
        id={id + "-label"}
        htmlFor={id}
      >
        {label}
        {required && " *"}
      </label>
      <div className={variant === "toolbar" ? "relative w-44" : "relative"}>
        <select
          ref={native}
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
          name={name}
          required={required}
          disabled={disabled}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onInvalid={(event) => {
            event.preventDefault();
            setInvalid(true);
            trigger.current?.focus();
          }}
        >
          {!options.some((option) => option.value === "") && (
            <option value="">{placeholder}</option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {autocomplete ? (
          <Input
            variant="custom"
            {...common}
            ref={(el) => {
              trigger.current = el;
            }}
            autoComplete="off"
            aria-autocomplete="list"
            placeholder={placeholder}
            value={open ? search.value : selectedLabel}
            className={common.className + " pr-9!"}
            onClick={() => {
              if (!open) show();
            }}
            onChange={(event) => {
              const text = event.target.value;
              search.change(text);
              setIndex(0);
              setOpen(true);
              setValue(
                options.find(
                  (option) => folding(option.label) === folding(text),
                )?.value ?? "",
              );
            }}
          />
        ) : (
          <Button
            variant="custom"
            {...common}
            ref={(el) => {
              trigger.current = el;
            }}
            type="button"
            onClick={() => (open ? setOpen(false) : show())}
          >
            {selectedLabel || placeholder}
          </Button>
        )}
        {autocomplete &&
        !disabled &&
        (open ? search.value : value && value !== placeholder) ? (
          <ClearSearch
            label={t("clearSearch", { label })}
            onClear={() => {
              search.flush("");
              setValue("");
              setIndex(0);
              setInvalid(false);
              setOpen(true);
              trigger.current?.focus();
            }}
          />
        ) : (
          <ChevronDown
            size={18}
            aria-hidden
            className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-navy ${variant === "search" ? "right-1 size-4 sm:right-2" : "right-3"}`}
          />
        )}
        <div
          hidden={!open}
          className={
            popup +
            " max-h-56 overflow-y-auto" +
            (variant === "search" ? " min-w-52" : "")
          }
        >
          {!filtered.length && (
            <Paragraph role="status" className="p-2 text-sm">
              {t("emptyOptions")}
            </Paragraph>
          )}
          <ul id={listId} role="listbox" aria-labelledby={id + "-label"}>
            {filtered.map((option, i) => (
              <li
                key={option.value}
                id={listId + "-" + i}
                role="option"
                aria-selected={value === option.value}
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => {
                  if (
                    !autocomplete ||
                    folding(option.label).includes(folding(search.value))
                  )
                    select(option.value);
                }}
                className={
                  "flex cursor-pointer items-center justify-between rounded px-2 py-2 hover:bg-mint " +
                  (i === active ? "bg-mint" : "")
                }
              >
                {option.label}
                {value === option.value && <Check size={16} aria-hidden />}
              </li>
            ))}
          </ul>
        </div>
      </div>
      {invalid && (
        <Paragraph
          role="alert"
          id={id + "-error"}
          variant="error" className="mt-1"
        >
          {t("requiredOption")}
        </Paragraph>
      )}
    </div>
  );
}

function iso(date: Date) {
  return [
    String(date.getFullYear()).padStart(4, "0"),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
const months = Array.from({ length: 12 }, (_, i) =>
  new Intl.DateTimeFormat("es-AR", { month: "long" }).format(
    new Date(2000, i, 1),
  ),
);
const fullDate = new Intl.DateTimeFormat("es-AR", { dateStyle: "full" });
export function CalendarInput(
  props: InputProps & { min?: string; max?: string },
) {
  const t = useTranslations("controls");
  const { id, name, label, required, disabled, min, max } = props;
  const [value, setValue] = useInput(props);
  const { open, setOpen, container } = useDisclosure();
  const opener = useRef<HTMLButtonElement>(null);
  const [cursor, setCursor] = useState(new Date());
  const [yearText, setYearText] = useState(String(cursor.getFullYear()));
  const dayRef = useRef<HTMLButtonElement>(null);
  const requestDayFocus = useRef(false);
  useEffect(() => {
    if (open && requestDayFocus.current) {
      dayRef.current?.focus();
      requestDayFocus.current = false;
    }
  }, [open, cursor]);
  function move(next: Date, focus = false) {
    if (next.getFullYear() < 1000 || next.getFullYear() > 9999) return;
    const candidate = iso(next);
    if (min && candidate < min) next = new Date(min + "T12:00:00");
    if (max && candidate > max) next = new Date(max + "T12:00:00");
    requestDayFocus.current = focus;
    setCursor(next);
    setYearText(String(next.getFullYear()));
  }
  function adjustMonth(delta: number, focus = false) {
    const last = new Date(
      cursor.getFullYear(),
      cursor.getMonth() + delta + 1,
      0,
    );
    last.setDate(Math.min(cursor.getDate(), last.getDate()));
    move(last, focus);
  }
  function openCalendar() {
    if (open) {
      setOpen(false);
      return;
    }
    const initial = value ? new Date(value + "T12:00:00") : new Date();
    move(Number.isNaN(initial.getTime()) ? new Date() : initial, true);
    setOpen(true);
  }
  function key(event: KeyboardEvent<HTMLButtonElement>) {
    const offsets: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
      Home: -((cursor.getDay() + 6) % 7),
      End: 6 - ((cursor.getDay() + 6) % 7),
    };
    if (event.key in offsets) {
      event.preventDefault();
      const next = new Date(cursor);
      next.setDate(next.getDate() + offsets[event.key]);
      move(next, true);
    } else if (event.key === "PageUp" || event.key === "PageDown") {
      event.preventDefault();
      adjustMonth(
        (event.key === "PageUp" ? -1 : 1) * (event.shiftKey ? 12 : 1),
        true,
      );
    }
  }
  const year = cursor.getFullYear(),
    month = cursor.getMonth();
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  return (
    <div ref={container} lang="es-AR">
      <label htmlFor={id} className={labelStyle}>
        {label}
        {required && " *"}
      </label>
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
            field + " pr-12 [&::-webkit-calendar-picker-indicator]:hidden"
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
          onClick={openCalendar}
        >
          <CalendarDays size={20} />
        </Button>
        {open && (
          <div
            role="dialog"
            aria-label={t("chooseDate", { label })}
            className={popup + " max-w-80"}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                setOpen(false);
                opener.current?.focus();
              }
            }}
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
                {months.map((name, i) => (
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
                onBlur={() => setYearText(String(year))}
                onChange={(event) => {
                  const text = event.target.value.replace(/\D/g, "");
                  setYearText(text);
                  if (text.length === 4 && Number(text) >= 1000)
                    adjustMonth((Number(text) - year) * 12);
                }}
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
              {Array.from(
                { length: new Date(year, month + 1, 0).getDate() },
                (_, i) => {
                  const date = new Date(year, month, i + 1),
                    dateValue = iso(date),
                    current = i + 1 === cursor.getDate();
                  return (
                    <Button
                      variant="custom"
                      key={i}
                      type="button"
                      ref={current ? dayRef : undefined}
                      disabled={Boolean(
                        (min && dateValue < min) || (max && dateValue > max),
                      )}
                      tabIndex={current ? 0 : -1}
                      aria-label={fullDate.format(date)}
                      aria-pressed={value === dateValue}
                      className="min-h-9 rounded disabled:text-slate-400 enabled:hover:bg-mint aria-pressed:bg-navy aria-pressed:text-white"
                      onKeyDown={key}
                      onClick={() => {
                        setValue(dateValue);
                        setOpen(false);
                        opener.current?.focus();
                      }}
                    >
                      {i + 1}
                    </Button>
                  );
                },
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
