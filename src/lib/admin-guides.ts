import { faqGuideSlugs } from "@/constants/admin/knowledge";
import { defaultMessages } from "@/i18n/messages";
import {
  localizeAdminGuides,
  searchAdminGuides as searchGuides,
} from "./admin-guide-search";

export { matchesGuideText, type AdminGuide } from "./admin-guide-search";

const messages = defaultMessages.adminKnowledge;
export const adminGuides = localizeAdminGuides(messages.guides);
export const adminFaq = faqGuideSlugs.map((slug) => ({
  slug,
  ...messages.faq[slug],
}));
export const adminGlossary = messages.glossary;

export function searchAdminGuides(query: string) {
  return searchGuides(query, adminGuides);
}
