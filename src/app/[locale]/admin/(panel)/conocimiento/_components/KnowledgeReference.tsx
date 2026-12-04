import { Disclosure } from "@/components/ui/Disclosure";
import { Link } from "@/components/ui/Link";
import { Paragraph } from "@/components/ui/Typography";
import type { KnowledgeFaq, KnowledgeTerm } from "@/types/admin/knowledge";
import { useTranslations } from "next-intl";

export function KnowledgeFaqs({ entries }: { entries: KnowledgeFaq[] }) {
  const t = useTranslations("adminKnowledge");

  return (
    <div className="divide-y divide-line">
      {entries.map(({ slug, q, a }) => (
        <Disclosure
          key={slug}
          variant="plain"
          className="bg-white p-4"
          summaryClassName="font-semibold"
          summary={q}
        >
          <Paragraph className="my-3">{a}</Paragraph>
          <Link navigation="native" href={"#" + slug} className="font-semibold underline">
            {t("viewGuide")}
          </Link>
        </Disclosure>
      ))}
    </div>
  );
}

export function KnowledgeGlossary({ terms }: { terms: KnowledgeTerm[] }) {
  return (
    <dl className="grid gap-4 sm:grid-cols-2">
      {terms.map(({ term, meaning }) => (
        <div key={term} className="border-t border-line pt-3">
          <dt className="font-semibold">{term}</dt>
          <dd className="mt-1 text-sm text-slate-700">{meaning}</dd>
        </div>
      ))}
    </dl>
  );
}
