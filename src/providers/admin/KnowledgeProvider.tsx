"use client";

import { createKnowledgeStore } from "@/stores/admin/knowledge";
import type { KnowledgeState } from "@/types/admin/knowledge";
import { createContext, useState, type PropsWithChildren } from "react";
import type { StoreApi } from "zustand/vanilla";

export const KnowledgeContext = createContext<StoreApi<KnowledgeState> | null>(null);

export function KnowledgeProvider({ children }: PropsWithChildren) {
  const [store] = useState(createKnowledgeStore);
  return (
    <KnowledgeContext.Provider value={store}>
      {children}
    </KnowledgeContext.Provider>
  );
}
