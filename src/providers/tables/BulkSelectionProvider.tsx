"use client";

import type {
  BulkSelectionContextValue,
  BulkSelectionProviderProps,
  SelectionEntry,
} from "@/types/ui/bulk-selection";
import { createContext, useMemo } from "react";

export const BulkSelectionStoreContext = createContext<BulkSelectionContextValue | null>(null);

export function BulkSelectionProvider<Entry extends SelectionEntry>({
  store,
  entries,
  children,
}: BulkSelectionProviderProps<Entry>) {
  const context = useMemo<BulkSelectionContextValue>(() => {
    const byId = new Map(entries.map((entry) => [entry.id, entry]));
    return {
      store,
      entries,
      hasEntry: (id) => byId.has(id),
      toggle(id) {
        const entry = byId.get(id);
        if (entry) store.getState().toggle(entry);
      },
      toggleAll: () => store.getState().toggleAll(entries),
    };
  }, [entries, store]);

  return (
    <BulkSelectionStoreContext.Provider value={context}>
      {children}
    </BulkSelectionStoreContext.Provider>
  );
}
