"use client";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createSearchDebounce } from "@/lib/search/search-debounce";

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
