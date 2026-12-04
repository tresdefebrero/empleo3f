"use client";

import { Check, ChevronDown } from "@/assets/icons";
import { useSelectInput } from "@/hooks/forms/useSelectInput";
import type { SelectInputProps } from "@/types/ui/select-input";
import { useTranslations } from "next-intl";
import { Button, Input } from "./Controls";
import { FieldPopover, fieldControlClass } from "./FieldPopover";
import { FormField } from "./FormLayout";
import { Label } from "./Label";
import { ClearSearch } from "./search";
import { Paragraph } from "./Typography";

export function SelectInput(props: SelectInputProps) {
  const t = useTranslations("controls");
  const {
    name,
    label,
    required,
    disabled,
    autocomplete,
    variant = "field",
    placeholder = t("selectPlaceholder"),
  } = props;
  const {
    id,
    listId,
    active,
    invalid,
    container,
    trigger,
    native,
    open,
    options,
    filtered,
    value,
    selectedLabel,
    text,
    setValue,
    key,
    show,
    choose,
    changeText,
    clear,
    validate,
    toggle,
  } = useSelectInput(props);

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
          : fieldControlClass + " pr-10",
  };
  return (
    <FormField
      ref={container}
      variant={variant === "filter" ? "filter" : "plain"}
      className={[
        props.className,
        variant === "toolbar" && "flex items-center gap-2",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <Label
        variant={
          variant === "search"
            ? "hidden"
            : variant === "toolbar"
              ? "muted"
              : "control"
        }
        required={required}
        id={id + "-label"}
        htmlFor={id}
      >
        {label}
      </Label>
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
            validate();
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
            value={open ? text : selectedLabel}
            className={common.className + " pr-9!"}
            onClick={() => {
              if (!open) show();
            }}
            onChange={(event) => changeText(event.target.value)}
          />
        ) : (
          <Button
            variant="custom"
            {...common}
            ref={(el) => {
              trigger.current = el;
            }}
            type="button"
            onClick={toggle}
          >
            {selectedLabel || placeholder}
          </Button>
        )}
        {autocomplete &&
        !disabled &&
        (open ? text : value && value !== placeholder) ? (
          <ClearSearch label={t("clearSearch", { label })} onClear={clear} />
        ) : (
          <ChevronDown
            size={18}
            aria-hidden
            className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-navy ${variant === "search" ? "right-1 size-4 sm:right-2" : "right-3"}`}
          />
        )}
        <FieldPopover
          hidden={!open}
          className={
            "max-h-56 overflow-y-auto" +
            (variant === "search" ? " min-w-52" : "")
          }
        >
          {!filtered.length && (
            <Paragraph variant="small" role="status" className="p-2">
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
                onClick={() => choose(option)}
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
        </FieldPopover>
      </div>
      {invalid && (
        <Paragraph
          role="alert"
          id={id + "-error"}
          variant="small"
          tone="danger"
          className="mt-1"
        >
          {t("requiredOption")}
        </Paragraph>
      )}
    </FormField>
  );
}
