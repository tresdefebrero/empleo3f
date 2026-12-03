"use client";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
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
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const cancel = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = undefined;
  }, []);
  useEffect(() => cancel, [cancel]);
  const reset = useCallback(
    (next: string) => {
      cancel();
      current.current = next;
      setValue(next);
    },
    [cancel],
  );
  const flush = useCallback(
    (next = current.current) => {
      reset(next);
      commit.current(next);
    },
    [reset],
  );
  const change = useCallback(
    (next: string) => {
      reset(next);
      if (!next) {
        commit.current("");
        return;
      }
      timer.current = setTimeout(() => {
        timer.current = undefined;
        commit.current(next);
      }, 300);
    },
    [reset],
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
