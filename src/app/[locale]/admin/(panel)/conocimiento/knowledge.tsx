"use client";
import { Disclosure } from "@/components/ui/Disclosure";
import type { Tab } from "@/types/admin/knowledge";
import { Form } from "@/components/ui/FormLayout";
import { Label } from "@/components/ui/Label";
import { faqGuideSlugs, knowledgeTabs } from "@/constants/admin/knowledge";
import { Card } from "@/components/ui/Card";
import { Tabs, TabPanel } from "@/components/ui/Tabs";
import { useTranslations } from "next-intl";

import { flipChevron } from "@/assets/animations/svg-motion";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Controls";

import { useEffect, useId, useState } from "react";

import { ArrowRight, ChevronDown, Search } from "@/assets/icons";
import {
  localizeAdminGuides,
  matchesGuideText,
  searchAdminGuides,
} from "@/lib/admin/admin-guide-search";
import { HelpIllustration } from "@/assets/illustrations/HelpIllustration";
import { useDebouncedSearch } from "@/hooks/search/useDebouncedSearch";
import { SearchInput } from "@/components/ui/search";

export function AdminKnowledge() {
  const t = useTranslations("adminKnowledge");
  const searchId = useId();
  const [query, setQuery] = useState(""),
    [tab, setTab] = useState<Tab>("guias"),
    [expanded, setExpanded] = useState("");
  const search = useDebouncedSearch("", setQuery);
  const clearQuery = search.flush;
  useEffect(() => {
    function follow() {
      const id = location.hash.slice(1);
      if (!id) return;
      if (id === "glosario" || id === "preguntas" || id === "guias") {
        setTab(id);
        return;
      }
      clearQuery("");
      setTab("guias");
      setExpanded(id);
      requestAnimationFrame(() =>
        document.getElementById(id)?.scrollIntoView({ block: "start" }),
      );
    }
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, [clearQuery]);
  const guides = searchAdminGuides(query, localizeAdminGuides(t.raw("guides"))),
    faqContent: Record<
      (typeof faqGuideSlugs)[number],
      { q: string; a: string }
    > = t.raw("faq"),
    adminFaq = faqGuideSlugs.map((slug) => ({ slug, ...faqContent[slug] })),
    adminGlossary: { term: string; meaning: string }[] = t.raw("glossary"),
    faqs = adminFaq.filter((f) => matchesGuideText(query, f.q + " " + f.a)),
    terms = adminGlossary.filter((g) =>
      matchesGuideText(query, g.term + " " + g.meaning),
    );
  const empty =
    (tab === "guias" ? guides : tab === "preguntas" ? faqs : terms).length ===
    0;
  const tabs = knowledgeTabs.map((key) => ({
    value: key,
    label: t(`tabs.${key}`),
    triggerId: "conocimiento-tab-" + key,
    panelId: "conocimiento-panel-" + key,
  }));
  return (
    <div className="mx-auto max-w-6xl space-y-7 pb-16 text-navy">
      <header className="flex items-center justify-between gap-3 border-b border-line pb-5">
        <div>
          <Heading as="h1" variant="section">
            {t("title")}
          </Heading>
          <Paragraph
            variant="detail"
            className="mt-2 max-w-prose  sm:text-base"
          >
            {t("intro")}
          </Paragraph>
        </div>
        <HelpIllustration kind="hero" className="hidden !w-44 sm:block" />
      </header>
      <Form
        variant="search"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          search.flush();
        }}
      >
        <Label variant="emphasized" htmlFor={searchId}>
          {t("searchLabel")}
        </Label>
        <div className="mt-2 flex max-w-2xl">
          <div className="relative grow">
            <Search aria-hidden size={17} className="absolute left-3 top-3.5" />
            <SearchInput
              variant="custom"
              id={searchId}
              clearLabel={t("clearSearch")}
              search={search}
              placeholder={t("searchPlaceholder")}
              className="h-11 w-full rounded-l border border-line bg-white pr-10 pl-10 [&::-webkit-search-cancel-button]:hidden"
            />
          </div>
          <Button variant="filled" type="submit" className="rounded-l-none">
            {t("search")}
          </Button>
        </div>
      </Form>
      <Tabs
        label={t("navigation")}
        items={tabs}
        value={tab}
        onChange={(key) => {
          setTab(key);
          history.replaceState(null, "", "#" + key);
        }}
      />
      {tabs.map((item) => (
        <TabPanel key={item.value} tab={item} hidden={tab !== item.value}>
          {tab === item.value && (
            <>
              {empty && <Paragraph role="status">{t("empty")}</Paragraph>}
              {tab === "guias" && (
                <div className="grid items-start gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {guides.map((g) => (
                    <Card
                      as="article"
                      variant="raised"
                      id={g.slug}
                      key={g.slug}
                      className="scroll-mt-5 border-b-4 border-b-teal-600"
                    >
                      <Heading as="h2">
                        <Button
                          variant="custom"
                          aria-expanded={expanded === g.slug}
                          aria-controls={"pasos-" + g.slug}
                          onClick={() =>
                            setExpanded(expanded === g.slug ? "" : g.slug)
                          }
                          className="flex min-h-24 w-full items-center gap-3 p-3 text-left font-semibold sm:p-4"
                        >
                          <HelpIllustration kind={g.art} className="!w-14" />
                          <span>{g.title}</span>
                          <ChevronDown
                            size={16}
                            aria-hidden
                            className={
                              "ml-auto shrink-0 " +
                              (expanded === g.slug ? flipChevron : "")
                            }
                          />
                        </Button>
                      </Heading>
                      <div
                        id={"pasos-" + g.slug}
                        hidden={expanded !== g.slug}
                        className="border-t border-line px-4 pt-3 pb-4 text-sm"
                      >
                        <Paragraph>{g.summary}</Paragraph>
                        <ol className="mt-3 list-decimal space-y-2 pl-5">
                          {g.steps.map((step) => (
                            <li key={step}>{step}</li>
                          ))}
                        </ol>
                        <Link
                          className="mt-4 inline-flex items-center gap-1 font-semibold underline"
                          href={g.href}
                        >
                          {t("openModule")} <ArrowRight size={14} aria-hidden />
                        </Link>
                        {g.slug === "mcp" && (
                          <Link
                            navigation="native"
                            className="ml-3 underline"
                            href="/api/mcp/docs"
                          >
                            {t("mcpDocs")}
                          </Link>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              )}
              {tab === "preguntas" && (
                <div className="divide-y divide-line">
                  {faqs.map((f) => (
                    <Disclosure
                      key={f.q}
                      variant="plain"
                      className="bg-white p-4"
                      summaryClassName="font-semibold"
                      summary={f.q}
                    >
                      <Paragraph className="my-3">{f.a}</Paragraph>
                      <Link
                        navigation="native"
                        href={"#" + f.slug}
                        className="font-semibold underline"
                        onClick={() => {
                          setExpanded(f.slug);
                          setTab("guias");
                          search.flush("");
                        }}
                      >
                        {t("viewGuide")}
                      </Link>
                    </Disclosure>
                  ))}
                </div>
              )}
              {tab === "glosario" && (
                <dl className="grid gap-4 sm:grid-cols-2">
                  {terms.map((g) => (
                    <div key={g.term} className="border-t border-line pt-3">
                      <dt className="font-semibold">{g.term}</dt>
                      <dd className="mt-1 text-sm text-slate-700">
                        {g.meaning}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </>
          )}
        </TabPanel>
      ))}
    </div>
  );
}
