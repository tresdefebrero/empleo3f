"use client";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useMemo,
  useState,
} from "react";
import { createSearchDebounce } from "@/lib/search-debounce";
import { X } from "lucide-react";

export function useDebouncedSearch(
  initial: string,
  onCommit: (value: string) => void,
) {
  const [value, setValue] = useState(initial);
  const current = useRef(initial);
  const commit = useRef(onCommit);
  useLayoutEffect(() => {
    commit.current = onCommit;
  }, [onCommit]);
  const debounce = useMemo(
    () => createSearchDebounce((next) => commit.current(next)),
    [],
  );
  useEffect(() => debounce.cancel, [debounce]);
  const update = useCallback((next: string) => {
    current.current = next;
    setValue(next);
  }, []);
  const reset = useCallback(
    (next: string) => {
      debounce.cancel();
      update(next);
    },
    [debounce, update],
  );
  const flush = useCallback(
    (next = current.current) => {
      update(next);
      debounce.flush(next);
    },
    [debounce, update],
  );
  const change = useCallback(
    (next: string) => {
      update(next);
      debounce.schedule(next);
    },
    [debounce, update],
  );
  return { value, change, flush, reset };
}

export function ClearSearch({
  label,
  onClear,
}: {
  label: string;
  onClear: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onPointerDown={(event) => event.preventDefault()}
      onClick={onClear}
      className="absolute inset-y-0 right-0 my-auto grid size-9 place-items-center rounded-full text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-navy"
    >
      <X size={16} aria-hidden />
    </button>
  );
}
