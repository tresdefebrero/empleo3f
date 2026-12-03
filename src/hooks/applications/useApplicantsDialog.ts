"use client";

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
    const url = new URL(window.location.href);
    if (!url.searchParams.has("postulaciones")) return;
    for (const name of ["postulaciones", "app", "ordenPostulantes", "dirPostulantes"])
      url.searchParams.delete(name);
    window.history.replaceState(window.history.state, "", url);
  };
}
