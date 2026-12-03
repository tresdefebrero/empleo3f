"use client";
import { Form } from "@/components/ui/FormLayout";
import { Label } from "@/components/ui/Label";
import { helpSections, type HelpGuideKind } from "@/constants/help/guides";
import { Disclosure } from "@/components/ui/Disclosure";

import { disclosureChevron, openChevron } from "@/assets/animations/svg-motion";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Controls";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Search } from "@/assets/icons";

import { PageContainer } from "@/components/ui/PageContainer";
import { Tabs, TabPanel } from "@/components/ui/Tabs";
import { useDebouncedSearch } from "@/hooks/search/useDebouncedSearch";
import { SearchInput } from "@/components/ui/search";

import { openAssistantInPlace } from "@/components/assistant-launch";
import { HelpIllustration } from "@/assets/illustrations/HelpIllustration";

type Section = (typeof helpSections)[number];
type Guide = {
  kind: HelpGuideKind;
  title: string;
  action: string;
  steps: string[];
  href: string;
};
type Entry = [string, string];
type Props = { guides: Guide[]; questions: Entry[]; terms: Entry[] };

const fold = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("es-AR");

function filterHelp(
  query: string,
  { guides, questions, terms }: Props,
  cvGuide: Guide,
  cvKeywords: string,
) {
  const words = fold(query.trim()).split(/\s+/).filter(Boolean);
  function matches(text: string) {
    const searchable = fold(text);
    return words.every((word) => searchable.includes(word));
  }
  const guidesFound = guides.filter((guide) =>
    matches([guide.title, guide.action, ...guide.steps].join(" ")),
  );
  return {
    guias:
      words.length && matches([cvGuide.title, cvKeywords].join(" "))
        ? [cvGuide, ...guidesFound]
        : guidesFound,
    preguntas: questions.filter((entry) => matches(entry.join(" "))),
    glosario: terms.filter((entry) => matches(entry.join(" "))),
  };
}

const guideStripes = {
  search: "border-b-[#66afab]",
  apply: "border-b-[#edaf54]",
  alerts: "border-b-[#7ab4d0]",
  offer: "border-b-[#e58d78]",
  skill: "border-b-[#aaa0c3]",
  assistant: "border-b-[#8fae72]",
  cv: "border-b-[#66afab]",
} satisfies Record<HelpGuideKind, string>;

function GuideCard({ guide }: { guide: Guide }) {
  if (guide.kind === "cv") {
    return (
      <Link
        href={guide.href}
        className={
          "group flex min-h-30 items-center gap-3 border border-line border-b-[6px] bg-white p-5 text-navy shadow-sm hover:bg-paper keyboard-focus " +
          guideStripes.cv
        }
      >
        <HelpIllustration kind="cv" className="w-14 shrink-0" />
        <span>
          <strong className="block">{guide.title}</strong>
          <span className="mt-1 block text-sm text-blue underline">
            {guide.action}
          </span>
        </span>
        <ArrowRight size={16} aria-hidden className="ml-auto shrink-0" />
      </Link>
    );
  }

  const launchesAssistant = guide.kind === "assistant";
  return (
    <Disclosure
      variant="guide"
      className={guideStripes[guide.kind]}
      summary={
        <>
          <HelpIllustration kind={guide.kind} className="w-full" />
          <Heading
            as="h3"
            className="text-base leading-tight font-bold text-navy sm:text-lg"
          >
            {guide.title}
          </Heading>
          <ChevronDown
            size={18}
            aria-hidden
            className={"shrink-0 text-navy " + disclosureChevron}
          />
        </>
      }
    >
      <div className="border-t border-line px-5 pt-4 pb-6">
        <ol className="space-y-2 list-decimal pl-5 text-sm leading-relaxed text-ink marker:font-bold marker:text-navy">
          {guide.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <Link
          href={guide.href}
          variant="guideAction"
          onClick={launchesAssistant ? openAssistantInPlace : undefined}
          aria-haspopup={launchesAssistant ? "dialog" : undefined}
          aria-controls={launchesAssistant ? "asistente-flotante" : undefined}
          className="mt-4"
        >
          {guide.action}
          <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
    </Disclosure>
  );
}

export function HelpDirectory(props: Props) {
  const [section, setSection] = useState<Section>("guias");
  const [query, setQuery] = useState("");
  const t = useTranslations("help");
  const cvTitle = useTranslations("seo.sections.cv");
  const cvKeywords = t("cvSearchKeywords");
  const cvGuide: Guide = {
    kind: "cv",
    title: cvTitle("title"),
    action: t("cvGuideAction"),
    href: "/ayuda/cv",
    steps: [],
  };
  const results = filterHelp(query, props, cvGuide, cvKeywords);
  const input = useRef<HTMLInputElement>(null);
  const searching = Boolean(query.trim());

  function select(next: Section, historyMode: "pushState" | "replaceState") {
    setSection(next);
    const url = new URL(window.location.href);
    if (url.hash !== "#" + next) {
      url.hash = next;
      window.history[historyMode](null, "", url);
    }
  }
  const search = useDebouncedSearch("", (text) => {
    setQuery(text);
    if (!text.trim()) return;
    const found = filterHelp(text, props, cvGuide, cvKeywords);
    if (!found[section].length) {
      const next = helpSections.find((s) => found[s].length);
      if (next) select(next, "replaceState");
    }
  });
  useEffect(() => {
    function restore() {
      const hash = window.location.hash.slice(1);
      const tab = helpSections.find((s) => s === hash);
      if (tab) setSection(tab);
      else if (!hash) setSection("guias");
    }
    restore();
    window.addEventListener("hashchange", restore);
    window.addEventListener("popstate", restore);
    return () => {
      window.removeEventListener("hashchange", restore);
      window.removeEventListener("popstate", restore);
    };
  }, []);
  function clear() {
    search.flush("");
    input.current?.focus();
  }
  const count = results[section].length;
  const total = helpSections.reduce(
    (sum, item) => sum + results[item].length,
    0,
  );
  const tabs = helpSections.map((id) => ({
    value: id,
    triggerId: id,
    panelId: "panel-" + id,
    label: (
      <>
        {t(`tabs.${id}`)}
        {searching && (
          <span className="ml-1 tabular-nums">({results[id].length})</span>
        )}
      </>
    ),
  }));
  return (
    <section aria-label={t("directoryLabel")} className="text-navy">
      <div className="bg-mint py-6 sm:py-8">
        <PageContainer>
          <Form
            role="search"
            aria-label={t("searchLabel")}
            onSubmit={(event) => {
              event.preventDefault();
              search.flush();
            }}
            className="max-w-3xl"
          >
            <Label
              htmlFor="buscar-ayuda"
              className="mb-3 block text-xl leading-tight font-medium tracking-tight sm:text-2xl"
            >
              {t("searchPrompt")}
            </Label>
            <div className="flex items-stretch">
              <div className="relative min-w-0 grow">
                <Search
                  size={18}
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-navy"
                />
                <SearchInput
                  variant="custom"
                  inputRef={input}
                  id="buscar-ayuda"
                  autoComplete="off"
                  className="h-12 w-full border border-navy/25 bg-white pr-11 pl-10 text-base text-ink placeholder:text-slate-600 [&::-webkit-search-cancel-button]:hidden"
                  clearLabel={t("clearSearch")}
                  search={search}
                  placeholder={t("searchPlaceholder")}
                />
              </div>
              <Button
                variant="filled"
                type="submit"
                className="rounded-l-none font-bold tracking-wide uppercase sm:px-6!"
              >
                {t("searchAction")}
              </Button>
            </div>
          </Form>
        </PageContainer>
      </div>
      <PageContainer className="pb-8 sm:pb-10">
        <Tabs
          label={t("sectionsLabel")}
          items={tabs}
          value={section}
          onChange={(id) => select(id, "pushState")}
          variant="roomy"
        />
        <Paragraph
          role="status"
          aria-live="polite"
          className={searching ? "mb-4 text-sm text-slate-700" : "sr-only"}
        >
          {searching && t("results", { count: total, query: query.trim() })}
        </Paragraph>
        {tabs.map((tab) => (
          <TabPanel
            key={tab.value}
            tab={tab}
            hidden={tab.value !== section}
            className="focus-visible:outline-navy"
          >
            {tab.value === section &&
              (!count ? (
                <div className="border-l-4 border-aqua bg-paper p-5">
                  <Paragraph>
                    {total ? t("emptySection") : t("emptyHint")}
                  </Paragraph>
                  <Button
                    variant="custom"
                    type="button"
                    onClick={clear}
                    className="mt-2 min-h-10 font-semibold text-blue underline"
                  >
                    {t("reset")}
                  </Button>
                </div>
              ) : tab.value === "guias" ? (
                <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {results.guias.map((guide) => (
                    <GuideCard key={guide.kind} guide={guide} />
                  ))}
                </div>
              ) : tab.value === "preguntas" ? (
                <div className="max-w-4xl divide-y divide-line border-y border-line">
                  {results.preguntas.map(([q, a]) => (
                    <Disclosure
                      key={q}
                      summary={
                        <>
                          {q}
                          <ChevronDown
                            size={18}
                            aria-hidden
                            className={"shrink-0 " + openChevron}
                          />
                        </>
                      }
                    >
                      <Paragraph className="max-w-prose pb-4 leading-relaxed text-ink">
                        {a}
                      </Paragraph>
                    </Disclosure>
                  ))}
                </div>
              ) : (
                <dl className="grid gap-x-8 gap-y-4 md:grid-cols-2">
                  {results.glosario.map(([term, definition]) => (
                    <div
                      key={term}
                      className="border-l-4 border-aqua bg-paper px-4 py-3"
                    >
                      <dt className="font-bold">{term}</dt>
                      <dd className="mt-1 leading-relaxed text-ink">
                        {definition}
                      </dd>
                    </div>
                  ))}
                </dl>
              ))}
          </TabPanel>
        ))}
      </PageContainer>
    </section>
  );
}
