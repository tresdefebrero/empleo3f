import { useTranslations } from "next-intl";
import { Lightbulb } from "lucide-react";

const topics = [
  "title",
  "organization",
  "description",
  "location",
  "modality",
  "quickRequirements",
  "requirements",
  "screeningQuestions",
  "inclusion",
  "contact",
] as const;
export type HelpTopic = (typeof topics)[number];

export function topicFromTarget(target: EventTarget | null) {
  if (!(target instanceof Element)) return;
  const value = target.closest<HTMLElement>("[data-help]")?.dataset.help;
  return topics.find((topic) => topic === value);
}
export function JobProposalHelp({ topic }: { topic: HelpTopic }) {
  const t = useTranslations("proposalHelp");
  return (
    <aside
      aria-label={t("label")}
      className="sticky top-6 hidden self-start rounded-lg border border-line bg-white p-5 lg:col-start-2 lg:row-start-1 lg:block"
    >
      <h2 className="flex items-center gap-2 text-lg font-semibold text-navy">
        <Lightbulb aria-hidden size={20} />
        {t("title")}
      </h2>
      <div
        key={topic}
        className="mt-4 border-l-4 border-aqua pl-4 motion-safe:animate-portal-enter"
      >
        <h3 className="text-base font-semibold text-navy">
          {t(`topics.${topic}.title`)}
        </h3>
        <p className="mt-1 text-sm leading-relaxed">
          {t(`topics.${topic}.tip`)}
        </p>
        <p className="mt-3 rounded bg-mint px-3 py-2 text-sm leading-relaxed">
          <strong className="block text-xs font-semibold text-navy">
            {t("example")}
          </strong>
          {t(`topics.${topic}.example`)}
        </p>
      </div>
    </aside>
  );
}
