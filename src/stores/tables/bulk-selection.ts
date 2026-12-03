import type { BulkSelectionState, SelectionEntry } from "@/types/ui/bulk-selection";
import { createStore } from "zustand/vanilla";

export function createBulkSelectionStore<Entry extends SelectionEntry>() {
  return createStore<BulkSelectionState<Entry>>()((set, get) => ({
    checked: new Map(),
    busy: false,
    intent: null,
    toggle(entry) {
      if (get().busy) return;
      const checked = new Map(get().checked);
      if (checked.has(entry.id)) checked.delete(entry.id);
      else checked.set(entry.id, entry);
      set({ checked, intent: null });
    },
    toggleAll(entries) {
      const { busy, checked } = get();
      if (busy) return;
      const allSelected = entries.every(({ id }) => checked.has(id));
      set({
        checked: allSelected
          ? new Map()
          : new Map(entries.map((entry) => [entry.id, checked.get(entry.id) ?? entry])),
        intent: null,
      });
    },
    clear() {
      if (!get().busy) set({ checked: new Map(), intent: null });
    },
    setIntent(intent) {
      if (!get().busy) set({ intent });
    },
    start() {
      const { busy, intent } = get();
      if (busy || !intent) return false;
      set({ busy: true });
      return true;
    },
    finish(applied) {
      if (applied) set({ busy: false, intent: null, checked: new Map() });
      else set({ busy: false, intent: null });
    },
  }));
}
