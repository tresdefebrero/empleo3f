"use client";

import { useDebouncedSearch } from "@/hooks/search/useDebouncedSearch";
import type { SelectInputProps, SelectOption } from "@/types/ui/select-input";
import { foldText } from "@/utils/text/fold";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useDisclosure } from "./useDisclosure";
import { useInput } from "./useInput";

const fold = (value: string) => foldText(value, "es-AR");

export function useSelectInput(props: SelectInputProps) {
  const generatedId = useId();
  const id = props.id ?? generatedId;
  const listId = id + "-options";
  const { autocomplete, disabled } = props;
  const options = props.options.map((option) =>
    typeof option === "string" ? { value: option, label: option } : option,
  );
  const [value, setValue] = useInput(props);
  const disclosure = useDisclosure();
  const open = disclosure.open && !disabled;
  const { container, setOpen } = disclosure;
  const [query, setQuery] = useState("");
  const search = useDebouncedSearch("", setQuery);
  const [index, setIndex] = useState(0);
  const [invalid, setInvalid] = useState(false);
  const trigger = useRef<HTMLInputElement | HTMLButtonElement | null>(null);
  const native = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled, setOpen]);

  function filter(text: string) {
    const term = fold(text);
    return options.filter((option) => fold(option.label).includes(term));
  }
  const filtered = filter(query);
  const active = Math.max(0, Math.min(index, filtered.length - 1));
  const selectedLabel = options.find((option) => option.value === value)?.label ?? value;

  function show() {
    search.flush("");
    setIndex(Math.max(0, options.findIndex((option) => option.value === value)));
    setOpen(true);
  }

  function select(option: string) {
    if (disabled) return;
    if (native.current) {
      native.current.value = option;
      native.current.dispatchEvent(new Event("change", { bubbles: true }));
    }
    search.flush("");
    setInvalid(false);
    setOpen(false);
    trigger.current?.focus();
  }

  function choose(option: SelectOption) {
    if (!autocomplete || fold(option.label).includes(fold(search.value)))
      select(option.value);
  }

  function changeText(text: string) {
    search.change(text);
    setIndex(0);
    setOpen(true);
    const match = options.find((option) => fold(option.label) === fold(text));
    setValue(match?.value ?? "");
    if (match) setInvalid(false);
  }

  function clear() {
    search.flush("");
    setValue("");
    setIndex(0);
    setInvalid(false);
    setOpen(true);
    trigger.current?.focus();
  }

  function validate() {
    setInvalid(true);
    trigger.current?.focus();
  }

  function key(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing) return;
    const { key } = event;
    if (key === "Escape") {
      if (open) {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
      }
      return;
    }
    if (key === "Tab") {
      setOpen(false);
      return;
    }
    const accept = key === "Enter" || (!autocomplete && key === " ");
    const move = key === "ArrowDown" || key === "ArrowUp";
    const edge = !autocomplete && (key === "Home" || key === "End");
    if (!accept && !move && !edge) return;
    event.preventDefault();
    if (!open) {
      show();
      return;
    }

    const choices =
      autocomplete && search.value !== query ? filter(search.value) : filtered;
    const last = choices.length - 1;
    if (last < 0) return;
    const current = Math.max(0, Math.min(index, last));
    if (accept) {
      select(choices[current].value);
      return;
    }
    if (autocomplete && search.value !== query) search.flush(search.value);
    if (edge) setIndex(key === "Home" ? 0 : last);
    else {
      const next = current + (key === "ArrowDown" ? 1 : -1);
      setIndex(Math.max(0, Math.min(last, next)));
    }
  }

  useEffect(() => {
    if (open) {
      document.getElementById(listId + "-" + active)?.scrollIntoView({ block: "nearest" });
    }
  }, [open, active, listId]);

  return {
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
    text: search.value,
    setValue,
    key,
    show,
    choose,
    changeText,
    clear,
    validate,
    toggle: () => (open ? setOpen(false) : show()),
  };
}
