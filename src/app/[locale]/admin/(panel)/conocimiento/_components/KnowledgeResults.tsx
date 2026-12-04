import { Paragraph } from "@/components/ui/Typography";
import { faqGuideSlugs } from "@/constants/admin/knowledge";
import { useKnowledgeStore } from "@/hooks/admin/useKnowledgeStore";
import {
  localizeAdminGuides,
  matchesGuideText,
  searchAdminGuides,
} from "@/lib/admin/admin-guide-search";
import type { GuideMessages } from "@/types/admin/admin-guide-search";
import type {
  KnowledgeFaqMessages,
  KnowledgeTab,
  KnowledgeTerm,
} from "@/types/admin/knowledge";
import { useTranslations } from "next-intl";
import { KnowledgeGuides } from "./KnowledgeGuides";
import { KnowledgeFaqs, KnowledgeGlossary } from "./KnowledgeReference";

export function KnowledgeResults({ tab }: { tab: KnowledgeTab }) {
  const t = useTranslations("adminKnowledge");
  const query = useKnowledgeStore((state) => state.query);
  const empty = <Paragraph role="status">{t("empty")}</Paragraph>;

  switch (tab) {
    case "guias": {
      const messages: GuideMessages = t.raw("guides");
      const guides = searchAdminGuides(query, localizeAdminGuides(messages));
      return guides.length ? <KnowledgeGuides guides={guides} /> : empty;
    }
    case "preguntas": {
      const messages: KnowledgeFaqMessages = t.raw("faq");
      const entries = faqGuideSlugs
        .map((slug) => ({ slug, ...messages[slug] }))
        .filter(({ q, a }) => matchesGuideText(query, q + " " + a));
      return entries.length ? <KnowledgeFaqs entries={entries} /> : empty;
    }
    case "glosario": {
      const glossary: KnowledgeTerm[] = t.raw("glossary");
      const terms = glossary.filter(({ term, meaning }) =>
        matchesGuideText(query, term + " " + meaning),
      );
      return terms.length ? <KnowledgeGlossary terms={terms} /> : empty;
    }
  }
}
