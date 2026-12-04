import type { KnowledgeState } from "@/types/admin/knowledge";
import { createStore } from "zustand/vanilla";

export function createKnowledgeStore() {
  return createStore<KnowledgeState>()((set) => ({
    tab: "guias",
    query: "",
    expandedGuide: null,
    selectTab: (tab) => set({ tab }),
    setQuery: (query) => set({ query }),
    toggleGuide: (slug) =>
      set(({ expandedGuide }) => ({
        expandedGuide: expandedGuide === slug ? null : slug,
      })),
    openGuide: (slug) => set({ tab: "guias", expandedGuide: slug }),
  }));
}
