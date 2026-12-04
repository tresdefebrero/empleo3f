"use client";

import { BulkSelectionStoreContext } from "@/providers/tables/BulkSelectionProvider";
import type {
  BulkSelectionProps,
  BulkSelectionState,
  SelectionEntry,
} from "@/types/ui/bulk-selection";
import { useContext } from "react";
import { useStore } from "zustand";
import type { StoreApi } from "zustand/vanilla";

function useBulkSelectionContext() {
  const context = useContext(BulkSelectionStoreContext);
  if (!context) throw new Error("Bulk checkboxes require BulkSelectionProvider");
  return context;
}

function countChecked(
  entries: readonly SelectionEntry[],
  checked: ReadonlyMap<string, SelectionEntry>,
) {
  return entries.filter(({ id }) => checked.has(id)).length;
}

export function useBulkHeader() {
  const { store, entries, toggleAll } = useBulkSelectionContext();
  const size = useStore(store, ({ checked }) => countChecked(entries, checked));
  const busy = useStore(store, (state) => state.busy);
  return { total: entries.length, size, toggleAll, busy };
}

export function useBulkCell(id: string) {
  const { store, hasEntry, toggle } = useBulkSelectionContext();
  const selected = useStore(store, ({ checked }) => checked.has(id)) && hasEntry(id);
  const busy = useStore(store, (state) => state.busy);
  return { selected, busy, toggle: () => toggle(id) };
}

export function useBulkSelection<Entry extends SelectionEntry>(
  store: StoreApi<BulkSelectionState<Entry>>,
  entries: readonly Entry[],
  onApply: BulkSelectionProps<Entry>["onApply"],
) {
  const intent = useStore(store, (state) => state.intent);
  const busy = useStore(store, (state) => state.busy);
  const size = useStore(store, ({ checked }) => countChecked(entries, checked));
  const { setIntent, clear } = store.getState();

  async function apply() {
    const state = store.getState();
    const selected = entries.flatMap(({ id }) => {
      const entry = state.checked.get(id);
      return entry ? [entry] : [];
    });
    if (!state.intent || !selected.length || !state.start()) return;

    let applied = false;
    try {
      applied = await onApply(state.intent.value, selected);
    } finally {
      state.finish(applied);
    }
  }

  return { size, busy, intent, setIntent, clear, apply };
}
