import { flipChevron } from "@/assets/animations/svg-motion";
import { ArrowRight, ChevronDown } from "@/assets/icons";
import { HelpIllustration } from "@/assets/illustrations/HelpIllustration";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Controls";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { useKnowledgeStore } from "@/hooks/admin/useKnowledgeStore";
import type { AdminGuide } from "@/types/admin/admin-guide-search";
import { useTranslations } from "next-intl";

function GuideCard({ guide }: { guide: AdminGuide }) {
  const t = useTranslations("adminKnowledge");
  const expanded = useKnowledgeStore((state) => state.expandedGuide === guide.slug);
  const toggle = useKnowledgeStore((state) => state.toggleGuide);
  const stepsId = "pasos-" + guide.slug;

  return (
    <Card
      as="article"
      variant="raised"
      id={guide.slug}
      className="scroll-mt-5 border-b-4 border-b-teal-600"
    >
      <Heading as="h2">
        <Button
          variant="custom"
          type="button"
          aria-expanded={expanded}
          aria-controls={stepsId}
          onClick={() => toggle(guide.slug)}
          className="flex min-h-24 w-full items-center gap-3 p-3 text-left font-semibold sm:p-4"
        >
          <HelpIllustration kind={guide.art} className="!w-14" />
          <span>{guide.title}</span>
          <ChevronDown
            size={16}
            aria-hidden
            className={"ml-auto shrink-0 " + (expanded ? flipChevron : "")}
          />
        </Button>
      </Heading>
      <div
        id={stepsId}
        hidden={!expanded}
        className="border-t border-line px-4 pt-3 pb-4 text-sm"
      >
        <Paragraph>{guide.summary}</Paragraph>
        <ol className="mt-3 list-decimal space-y-2 pl-5">
          {guide.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <Link
          className="mt-4 inline-flex items-center gap-1 font-semibold underline"
          href={guide.href}
        >
          {t("openModule")} <ArrowRight size={14} aria-hidden />
        </Link>
        {guide.slug === "mcp" && (
          <Link navigation="native" className="ml-3 underline" href="/api/mcp/docs">
            {t("mcpDocs")}
          </Link>
        )}
      </div>
    </Card>
  );
}

export function KnowledgeGuides({ guides }: { guides: readonly AdminGuide[] }) {
  return (
    <div className="grid items-start gap-3 md:grid-cols-2 xl:grid-cols-3">
      {guides.map((guide) => (
        <GuideCard key={guide.slug} guide={guide} />
      ))}
    </div>
  );
}
