import type { faqGuideSlugs, guideRoutes, knowledgeTabs } from "@/constants/admin/knowledge";

export type KnowledgeTab = (typeof knowledgeTabs)[number];
export type KnowledgeGuideSlug = (typeof guideRoutes)[number]["slug"];

export type KnowledgeState = {
  tab: KnowledgeTab;
  query: string;
  expandedGuide: KnowledgeGuideSlug | null;
  selectTab: (tab: KnowledgeTab) => void;
  setQuery: (query: string) => void;
  toggleGuide: (slug: KnowledgeGuideSlug) => void;
  openGuide: (slug: KnowledgeGuideSlug) => void;
};

export type KnowledgeFaq = {
  slug: (typeof faqGuideSlugs)[number];
  q: string;
  a: string;
};

export type KnowledgeFaqMessages = Record<
  KnowledgeFaq["slug"],
  Omit<KnowledgeFaq, "slug">
>;

export type KnowledgeTerm = { term: string; meaning: string };
