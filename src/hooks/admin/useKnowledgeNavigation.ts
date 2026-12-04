"use client";

import { guideRoutes, knowledgeTabs } from "@/constants/admin/knowledge";
import { useKnowledgeStore } from "@/hooks/admin/useKnowledgeStore";
import type { KnowledgeGuideSlug, KnowledgeTab } from "@/types/admin/knowledge";
import { useEffect, useState } from "react";

export function useFollowKnowledgeHash(clearSearch: (value: string) => void) {
  const selectTab = useKnowledgeStore((state) => state.selectTab);
  const openGuide = useKnowledgeStore((state) => state.openGuide);
  const [scrollTarget, setScrollTarget] = useState<
    { slug: KnowledgeGuideSlug } | null
  >(null);

  useEffect(() => {
    function followHash() {
      const id = window.location.hash.slice(1);
      const tab = knowledgeTabs.find((key) => key === id);
      if (tab) {
        setScrollTarget(null);
        selectTab(tab);
        return;
      }
      const guide = guideRoutes.find(({ slug }) => slug === id);
      if (guide) {
        clearSearch("");
        openGuide(guide.slug);
        setScrollTarget({ slug: guide.slug });
      }
    }

    followHash();
    window.addEventListener("hashchange", followHash);
    return () => window.removeEventListener("hashchange", followHash);
  }, [clearSearch, openGuide, selectTab]);

  useEffect(() => {
    // The guide is mounted after the tab opens and the search is cleared.
    if (!scrollTarget) return;
    document.getElementById(scrollTarget.slug)?.scrollIntoView({ block: "start" });
  }, [scrollTarget]);
}

export function useSelectKnowledgeTab() {
  const selectTab = useKnowledgeStore((state) => state.selectTab);

  return function navigateToTab(tab: KnowledgeTab) {
    selectTab(tab);
    window.history.replaceState(null, "", "#" + tab);
  };
}
