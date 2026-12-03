"use client";

import type { ToastState } from "@/types/ui/toast";
import { createContext } from "react";
import type { StoreApi } from "zustand/vanilla";

export const ToastStoreContext = createContext<StoreApi<ToastState> | null>(null);
