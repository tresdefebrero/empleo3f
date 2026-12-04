"use client";

import { applicantsDialogQuery } from "@/constants/admin/applications";
import { replaceBrowserQuery } from "@/lib/navigation/browser-query";
import { ApplicantsDialogContext } from "@/providers/applications/ApplicantsStoreProvider";
import type { ApplicantsDialogState } from "@/types/applications/applicants-dialog";
import { useContext } from "react";
import { useStore } from "zustand";

export function useApplicantsDialog<T>(select: (state: ApplicantsDialogState) => T) {
  const store = useContext(ApplicantsDialogContext);
  if (!store) throw new Error("useApplicantsDialog requires an ApplicantsStoreProvider");
  return useStore(store, select);
}

export function useCloseApplicantsDialog() {
  const close = useApplicantsDialog((state) => state.close);

  return () => {
    close();
    replaceBrowserQuery((params) => {
      if (!params.has(applicantsDialogQuery.offer)) return;
      for (const key of Object.values(applicantsDialogQuery)) params.delete(key);
    });
  };
}
