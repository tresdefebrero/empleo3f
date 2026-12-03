"use client";

import { ToastViewport } from "@/components/ui/Toast";
import { createToastStore } from "@/stores/feedback/toast";
import type { WithChildren } from "@/types/ui/layout";
import { useState } from "react";
import { ToastStoreContext } from "./toast-context";

export function ToastProvider({ children }: WithChildren) {
  const [store] = useState(createToastStore);

  return (
    <ToastStoreContext.Provider value={store}>
      {children}
      <ToastViewport />
    </ToastStoreContext.Provider>
  );
}
