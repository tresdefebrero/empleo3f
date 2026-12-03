import type { guideRoutes } from "@/constants/admin/knowledge";

export type AdminGuide = {
  slug: string;
  title: string;
  summary: string;
  steps: string[];
  href: string;
  art: "search" | "apply" | "alerts" | "offer" | "skill" | "assistant" | "cv";
  keywords: string;
};

export type GuideCopy = Pick<AdminGuide, "title" | "summary" | "steps" | "keywords">;

export type GuideMessages = Record<(typeof guideRoutes)[number]["slug"], GuideCopy>;
