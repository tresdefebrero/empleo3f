"use client";

import { createApplicantsDialogStore } from "@/stores/applications/applicants-dialog";
import type { ApplicantsDialogState, ApplicantsProviderProps } from "@/types/applications/applicants-dialog";
import { createContext, useState } from "react";
import type { StoreApi } from "zustand/vanilla";

export const ApplicantsDialogContext = createContext<StoreApi<ApplicantsDialogState> | null>(null);

export function ApplicantsStoreProvider({ initial, children }: ApplicantsProviderProps) {
  const [store] = useState(() => createApplicantsDialogStore(initial));

  return (
    <ApplicantsDialogContext.Provider value={store}>
      {children}
    </ApplicantsDialogContext.Provider>
  );
}
