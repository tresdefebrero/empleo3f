"use client";
import { Button, Input } from "@/components/ui/Controls";

import { type ComponentProps, type RefObject, useRef } from "react";
import type { useDebouncedSearch } from "@/hooks/search/useDebouncedSearch";
import { X } from "@/assets/icons";

export function ClearSearch({
  label,
  onClear,
}: {
  label: string;
  onClear: () => void;
}) {
  return (
    <Button
      variant="custom"
      type="button"
      aria-label={label}
      title={label}
      onPointerDown={(event) => event.preventDefault()}
      onClick={onClear}
      className="absolute inset-y-0 right-0 my-auto grid size-9 place-items-center rounded-full text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-navy"
    >
      <X size={16} aria-hidden />
    </Button>
  );
}

export function SearchInput({
  search,
  clearLabel,
  inputRef,
  ...props
}: Omit<ComponentProps<typeof Input>, "type" | "value" | "onChange" | "ref"> & {
  search: ReturnType<typeof useDebouncedSearch>;
  clearLabel: string;
  inputRef?: RefObject<HTMLInputElement | null>;
}) {
  const localRef = useRef<HTMLInputElement>(null);
  const ref = inputRef ?? localRef;
  return (
    <>
      <Input
        {...props}
        ref={ref}
        type="search"
        value={search.value}
        onChange={(event) => search.change(event.target.value)}
      />
      {search.value && (
        <ClearSearch
          label={clearLabel}
          onClear={() => {
            search.flush("");
            ref.current?.focus();
          }}
        />
      )}
    </>
  );
}
