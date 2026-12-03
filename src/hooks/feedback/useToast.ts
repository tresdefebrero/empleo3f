"use client";
import { createContext, useContext } from "react";

export type ToastTone = "success" | "info" | "error";
export type ToastNotice = { tone: ToastTone; message: string };

export const ToastContext = createContext<
  ((notice: ToastNotice) => void) | null
>(null);

export function useToast() {
  const notify = useContext(ToastContext);
  if (!notify) throw new Error("useToast requires a ToastProvider");
  return notify;
}
