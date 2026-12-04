"use client";

import { KnowledgeContext } from "@/providers/admin/KnowledgeProvider";
import type { KnowledgeState } from "@/types/admin/knowledge";
import { useContext } from "react";
import { useStore } from "zustand";

export function useKnowledgeStore<T>(selector: (state: KnowledgeState) => T) {
  const store = useContext(KnowledgeContext);
  if (!store) throw new Error("KnowledgeProvider is required");
  return useStore(store, selector);
}
