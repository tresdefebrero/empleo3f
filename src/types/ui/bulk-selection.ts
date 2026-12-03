import type { ReactNode } from "react";
import type { StoreApi } from "zustand/vanilla";
import type { WithChildren } from "./layout";

export type SelectionEntry = { id: string };

export type BulkIntent = { value: string; label: string };

export type BulkAction = BulkIntent & { icon: ReactNode };

export type BulkSelectionSnapshot<Entry extends SelectionEntry = SelectionEntry> = {
  checked: ReadonlyMap<string, Entry>;
  busy: boolean;
  intent: BulkIntent | null;
};

export type BulkSelectionState<Entry extends SelectionEntry> =
  BulkSelectionSnapshot<Entry> & {
    toggle: (entry: Entry) => void;
    toggleAll: (entries: readonly Entry[]) => void;
    clear: () => void;
    setIntent: (intent: BulkIntent | null) => void;
    start: () => boolean;
    finish: (applied: boolean) => void;
  };

export type BulkSelectionContextValue = {
  store: Pick<StoreApi<BulkSelectionSnapshot>, "getState" | "getInitialState" | "subscribe">;
  entries: readonly SelectionEntry[];
  hasEntry: (id: string) => boolean;
  toggle: (id: string) => void;
  toggleAll: () => void;
};

export type BulkSelectionProviderProps<Entry extends SelectionEntry> = WithChildren & {
  store: StoreApi<BulkSelectionState<Entry>>;
  entries: readonly Entry[];
};

export type BulkSelectionProps<Entry extends SelectionEntry> = WithChildren & {
  entries: readonly Entry[];
  countLabel: (count: number) => string;
  actions: readonly BulkAction[];
  options?: {
    label: string;
    placeholder: string;
    items: readonly { value: string; label: string; confirmation: string }[];
  };
  inactiveMessage?: string;
  onApply: (value: string, selected: Entry[]) => Promise<boolean>;
};

export type BulkCellProps = {
  id: string;
  label: string;
};
