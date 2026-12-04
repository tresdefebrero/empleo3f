"use client";

import { HelpIllustration } from "@/assets/illustrations/HelpIllustration";
import { PageContainer } from "@/components/ui/PageContainer";
import { Tabs, TabPanel } from "@/components/ui/Tabs";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { knowledgeTabs } from "@/constants/admin/knowledge";
import { useSelectKnowledgeTab } from "@/hooks/admin/useKnowledgeNavigation";
import { useKnowledgeStore } from "@/hooks/admin/useKnowledgeStore";
import { useTranslations } from "next-intl";
import { KnowledgeResults } from "./_components/KnowledgeResults";
import { KnowledgeSearch } from "./_components/KnowledgeSearch";

export function AdminKnowledge() {
  const t = useTranslations("adminKnowledge");
  const tab = useKnowledgeStore((state) => state.tab);
  const navigateToTab = useSelectKnowledgeTab();
  const tabs = knowledgeTabs.map((key) => ({
    value: key,
    label: t(`tabs.${key}`),
    triggerId: "conocimiento-tab-" + key,
    panelId: "conocimiento-panel-" + key,
  }));

  return (
    <PageContainer constrained={false} className="mx-auto max-w-6xl space-y-7 pb-16 text-navy">
      <header className="flex items-center justify-between gap-3 border-b border-line pb-5">
        <div>
          <Heading as="h1" variant="section">{t("title")}</Heading>
          <Paragraph variant="reading" tone="secondary" className="mt-2 max-w-prose">
            {t("intro")}
          </Paragraph>
        </div>
        <HelpIllustration kind="hero" className="hidden !w-44 sm:block" />
      </header>
      <KnowledgeSearch />
      <Tabs label={t("navigation")} items={tabs} value={tab} onChange={navigateToTab} />
      {tabs.map((item) => (
        <TabPanel key={item.value} tab={item} hidden={tab !== item.value}>
          {tab === item.value && <KnowledgeResults tab={item.value} />}
        </TabPanel>
      ))}
    </PageContainer>
  );
}
