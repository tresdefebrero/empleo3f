import { guideRoutes } from "@/constants/admin/knowledge";
import { stop, synonyms } from "@/constants/admin/guide-search";

export type AdminGuide = {
  slug: string;
  title: string;
  summary: string;
  steps: string[];
  href: string;
  art: "search" | "apply" | "alerts" | "offer" | "skill" | "assistant" | "cv";
  keywords: string;
};

type GuideCopy = Pick<AdminGuide, "title" | "summary" | "steps" | "keywords">;
type GuideMessages = Record<(typeof guideRoutes)[number]["slug"], GuideCopy>;

export function localizeAdminGuides(messages: GuideMessages): AdminGuide[] {
  return guideRoutes.map((route) => ({ ...route, ...messages[route.slug] }));
}

const fold = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

function tokens(q: string) {
  return [...new Set(fold(q).match(/[a-z0-9]+/g) || [])]
    .filter((t) => !stop.has(t))
    .map((t) => synonyms[t] ?? t);
}
export function matchesGuideText(q: string, text: string) {
  const wanted = tokens(q),
    hay = fold(text);
  return (
    !q.trim() || (wanted.length > 0 && wanted.every((t) => hay.includes(t)))
  );
}
export function searchAdminGuides(q: string, guides: readonly AdminGuide[]) {
  const wanted = tokens(q);
  if (!q.trim()) return guides;
  if (!wanted.length) return [];
  return guides
    .map((guide) => {
      const primary = fold(guide.title + " " + guide.keywords),
        body = fold(guide.summary + " " + guide.steps.join(" "));
      const scores = wanted.map((t) =>
        primary.includes(t) ? 4 : body.includes(t) ? 1 : 0,
      );
      return {
        guide,
        score: scores.every(Boolean)
          ? scores.reduce<number>((a, b) => a + b, 0)
          : 0,
      };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.guide);
}
