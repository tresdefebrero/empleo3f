import { foldText } from "@/utils/text/fold";
import type { AdminGuide, GuideMessages } from "@/types/admin/admin-guide-search";
import { guideRoutes } from "@/constants/admin/knowledge";
import { stop, synonyms } from "@/constants/admin/guide-search";

export function localizeAdminGuides(messages: GuideMessages): AdminGuide[] {
  return guideRoutes.map((route) => ({ ...route, ...messages[route.slug] }));
}

function tokens(q: string) {
  return [...new Set(foldText(q).match(/[a-z0-9]+/g) || [])]
    .filter((t) => !stop.has(t))
    .map((t) => synonyms[t] ?? t);
}
export function matchesGuideText(q: string, text: string) {
  const wanted = tokens(q),
    hay = foldText(text);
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
      const primary = foldText(guide.title + " " + guide.keywords),
        body = foldText(guide.summary + " " + guide.steps.join(" "));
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
