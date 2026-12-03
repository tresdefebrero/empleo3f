import { Card } from "@/components/ui/Card";
import { employmentGuideTopics } from "@/constants/proposals/presentation";

import { Heading, Paragraph } from "@/components/ui/Typography";
import { useTranslations } from "next-intl";
import { Lightbulb } from "@/assets/icons";

export type HelpTopic = (typeof employmentGuideTopics)[number];

export function topicFromTarget(target: EventTarget | null) {
  if (!(target instanceof Element)) return;
  const value = target.closest<HTMLElement>("[data-help]")?.dataset.help;
  return employmentGuideTopics.find((topic) => topic === value);
}
export function JobProposalHelp({ topic }: { topic: HelpTopic }) {
  const t = useTranslations("proposalHelp");
  return (
    <Card
      as="aside"
      aria-label={t("label")}
      padding="standard"
      className="sticky top-6 hidden self-start lg:col-start-2 lg:row-start-1 lg:block"
    >
      <Heading
        as="h2"
        variant="small"
        className="flex items-center gap-2 text-navy"
      >
        <Lightbulb aria-hidden size={20} />
        {t("title")}
      </Heading>
      <div
        key={topic}
        className="mt-4 border-l-4 border-aqua pl-4 motion-safe:animate-portal-enter"
      >
        <Heading as="h3" variant="label" className="text-navy">
          {t(`topics.${topic}.title`)}
        </Heading>
        <Paragraph variant="supporting" className="mt-1">
          {t(`topics.${topic}.tip`)}
        </Paragraph>
        <Paragraph className="mt-3 rounded bg-mint px-3 py-2 text-sm leading-relaxed">
          <strong className="block text-xs font-semibold text-navy">
            {t("example")}
          </strong>
          {t(`topics.${topic}.example`)}
        </Paragraph>
      </div>
    </Card>
  );
}
