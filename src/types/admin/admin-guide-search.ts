import type { KnowledgeGuideSlug } from "./knowledge";

export type AdminGuide = {
  slug: KnowledgeGuideSlug;
  title: string;
  summary: string;
  steps: string[];
  href: string;
  art: "search" | "apply" | "alerts" | "offer" | "skill" | "assistant" | "cv";
  keywords: string;
};

export type GuideCopy = Pick<AdminGuide, "title" | "summary" | "steps" | "keywords">;

export type GuideMessages = Record<KnowledgeGuideSlug, GuideCopy>;
