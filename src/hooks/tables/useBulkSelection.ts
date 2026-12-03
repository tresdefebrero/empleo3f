"use client";
import { createContext, useContext, useMemo, useState } from "react";

export type SelectionEntry = { id: string };
type Selection = {
  total: number;
  size: number;
  busy: boolean;
  isSelected: (id: string) => boolean;
  toggle: (id: string) => void;
  toggleAll: () => void;
};

export const BulkSelectionContext = createContext<Selection | null>(null);

export function useBulkSelectionContext() {
  const selection = useContext(BulkSelectionContext);
  if (!selection) throw new Error("Bulk checkboxes require BulkSelection");
  return selection;
}

export function useBulkSelection<Entry extends SelectionEntry>(
  entries: readonly Entry[],
) {
  const available = useMemo(
    () => new Map(entries.map((entry) => [entry.id, entry])),
    [entries],
  );
  const [checked, setChecked] = useState<ReadonlyMap<string, Entry>>(
    () => new Map(),
  );
  const selected = entries.flatMap(({ id }) => {
    const entry = checked.get(id);
    return entry ? [entry] : [];
  });

  function toggle(id: string) {
    const entry = available.get(id);
    if (!entry) return;
    setChecked((previous) => {
      const next = new Map(previous);
      if (next.has(id)) next.delete(id);
      else next.set(id, entry);
      return next;
    });
  }
  function toggleAll() {
    setChecked((previous) =>
      entries.every(({ id }) => previous.has(id))
        ? new Map()
        : new Map(
            entries.map((entry) => [entry.id, previous.get(entry.id) ?? entry]),
          ),
    );
  }
  return {
    selected,
    isSelected: (id: string) => available.has(id) && checked.has(id),
    toggle,
    toggleAll,
    clear: () => setChecked(new Map()),
  };
}
