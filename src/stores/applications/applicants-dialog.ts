import type { ApplicantsDialogState, ApplicantsDialogTarget } from "@/types/applications/applicants-dialog";
import { createStore } from "zustand/vanilla";

export function createApplicantsDialogStore(initial: ApplicantsDialogTarget | null) {
  return createStore<ApplicantsDialogState>()((set) => ({
    target: initial,
    open: (job) => set({ target: { job } }),
    close: () => set({ target: null }),
  }));
}
