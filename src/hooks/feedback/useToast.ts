"use client";

import { ToastStoreContext } from "@/providers/feedback/toast-context";
import type { ToastState } from "@/types/ui/toast";
import { useContext } from "react";
import { useStore } from "zustand";

export function useToastStore<T>(select: (state: ToastState) => T) {
  const store = useContext(ToastStoreContext);
  if (!store) throw new Error("useToastStore requires a ToastProvider");
  return useStore(store, select);
}

export function useToast() {
  return useToastStore((state) => state.notify);
}
