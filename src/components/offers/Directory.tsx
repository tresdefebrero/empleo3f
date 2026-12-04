"use client";
import { useHomeSectionScroll } from "@/hooks/navigation/useHomeSectionScroll";
import type { DirectoryCardsProps, DirectoryProps } from "@/types/offers/directory";
import { homeSections } from "@/constants/home-sections";
import { Form } from "@/components/ui/FormLayout";
import { Label } from "@/components/ui/Label";

import { Heading, Paragraph } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Controls";

import { useRef } from "react";
import { ArrowDown, LayoutGrid, List, Search, MapPin } from "@/assets/icons";
import { useTranslations } from "next-intl";

import { PageContainer } from "@/components/ui/PageContainer";
import { Tabs, TabPanel } from "@/components/ui/Tabs";
import { DirectoryJobCard } from "./DirectoryJobCard";
import { useOfferDirectory } from "@/hooks/offers/useOfferDirectory";
import { SearchInput } from "@/components/ui/search";
import { SelectInput } from "@/components/ui/SelectInput";

const grid =
  "grid grid-cols-4 gap-[clamp(0.8rem,1.6vw,1.3rem)] max-[1000px]:grid-cols-3 max-[760px]:grid-cols-2 max-[500px]:grid-cols-1";

function DirectoryCards({ jobs, list }: DirectoryCardsProps) {
  return (
    <div className={list ? "grid grid-cols-1 gap-3" : grid}>
      {jobs.map((job) => (
        <DirectoryJobCard key={job.id} job={job} list={list} />
      ))}
    </div>
  );
}

export default function Directory({ jobs, filters }: DirectoryProps) {
  useHomeSectionScroll(homeSections.offers);
  const t = useTranslations("home");
  const results = useRef<HTMLDivElement>(null);
  const {
    search,
    places,
    location,
    sectors,
    area,
    mode,
    order,
    view,
    available,
    total,
    visible,
    groups,
    hasMore,
    selectLocation,
    selectArea,
    selectMode,
    selectOrder,
    setView,
    reset,
    showMore,
  } = useOfferDirectory(jobs, filters);
  const tabs = [
    {
      value: "all",
      label: t("allOffers"),
      triggerId: "jobdir-tab-all",
      panelId: "jobdir-panel-all",
    },
    {
      value: "grouped",
      label: t("groupBySector"),
      triggerId: "jobdir-tab-grouped",
      panelId: "jobdir-panel-grouped",
    },
  ] as const;
  return (
    <section
      id={homeSections.offers}
      className="scroll-mt-4 bg-paper text-[#101a21] [&_:is(button,input,a):focus-visible]:outline-3 [&_:is(button,input,a):focus-visible]:outline-[#1278ae] [&_:is(button,input,a):focus-visible]:outline-offset-2"
    >
      <div className="bg-mint">
        <PageContainer className="pt-[clamp(1.5rem,3.2vw,2.7rem)] pb-[1.7rem] max-[500px]:pt-[1.45rem] max-[500px]:pb-[1.2rem]">
          <Form
            className="w-full"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              search.flush();
              results.current?.focus();
            }}
          >
            <Heading
              as="h2"
              variant="subsection"
              tone="brand"
              weight="regular"
              className="mb-[0.85rem]"
            >
              <Label htmlFor="jobdir-search">{t("searchPrompt")}</Label>
            </Heading>
            <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-stretch rounded-md border border-[#96a8b1] sm:flex bg-white text-navy [&_:focus-visible]:outline-offset-[-3px]!">
              <div className="relative col-span-2 min-w-0 border-b border-line sm:w-[min(30%,17rem)] sm:shrink-0 sm:border-r sm:border-b-0">
                <MapPin
                  size={17}
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-2 z-10 -translate-y-1/2 sm:left-3"
                />
                <SelectInput
                  id="jobdir-location"
                  name="location"
                  label={t("locationLabel")}
                  variant="search"
                  autocomplete
                  options={[{ value: "", label: t("anywhere") }, ...places]}
                  placeholder={t("anywhere")}
                  value={location}
                  onChange={selectLocation}
                />
              </div>
              <div className="relative flex min-w-0 flex-1">
                <SearchInput
                  variant="custom"
                  className="min-w-0 flex-1 border-0 bg-transparent py-2 pr-9 pl-2 text-sm text-ink placeholder:text-[#526575] sm:pl-4 sm:text-base [&::-webkit-search-cancel-button]:hidden"
                  id="jobdir-search"
                  clearLabel={t("clearSearch")}
                  search={search}
                  placeholder={t("searchPlaceholder")}
                />
              </div>
              <Button
                variant="filled"
                className="min-w-11 shrink-0 rounded-t-none rounded-l-none px-3! sm:rounded-tr font-[650] tracking-[0.045em] uppercase sm:px-7!"
                type="submit"
                aria-label={t("searchButton")}
              >
                <Search size={18} aria-hidden />
                <span className="hidden sm:inline">{t("searchButton")}</span>
              </Button>
            </div>
          </Form>
          <div
            className="mt-4 flex flex-wrap gap-[0.47rem] max-[500px]:gap-[0.38rem]"
            role="group"
            aria-label={t("filterBySector")}
          >
            <Button
              variant="filterChip"
              type="button"
              aria-pressed={!area}
              onClick={() => selectArea("")}
            >
              {t("allSectors")}
            </Button>
            {sectors.map((s) => (
              <Button
                variant="filterChip"
                key={s}
                type="button"
                aria-pressed={area === s}
                onClick={() => selectArea(area === s ? "" : s)}
              >
                {s}
              </Button>
            ))}
          </div>
        </PageContainer>
      </div>
      <div className="bg-white shadow-[0_1px_0_#dce4e2]">
        <Tabs
          variant="directory"
          constrained
          label={t("viewLabel")}
          items={tabs}
          value={mode}
          onChange={selectMode}
        />
      </div>
      <div id="jobdir-results">
        {tabs.map((tab) => (
          <TabPanel
            key={tab.value}
            tab={tab}
            constrained
            hidden={mode !== tab.value}
            className="pt-[1.15rem] pb-[2.8rem] outline-offset-[-2px]"
            ref={mode === tab.value ? results : undefined}
          >
            {mode === tab.value && (
              <>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
                  <Paragraph tone="brand" weight="semibold" aria-live="polite">
                    {t("availableCount", { count: available })}
                    {total > available && (
                      <span className="ml-2 text-sm font-normal">
                        {t("unverifiedCount", {
                          count: total - available,
                        })}
                      </span>
                    )}
                  </Paragraph>
                  <div className="flex flex-wrap items-center gap-3">
                    <SelectInput
                      id="jobdir-order"
                      label={t("order")}
                      variant="toolbar"
                      value={order}
                      options={[
                        { value: "reference", label: t("largestReference") },
                        { value: "title", label: t("titleSort") },
                        { value: "location", label: t("locationSort") },
                      ]}
                      onChange={selectOrder}
                    />
                    <div
                      role="group"
                      aria-label={t("layoutLabel")}
                      className="inline-flex overflow-hidden rounded border border-line"
                    >
                      {(
                        [
                          { key: "grid", label: t("grid"), icon: LayoutGrid },
                          { key: "list", label: t("list"), icon: List },
                        ] as const
                      ).map(({ key, label, icon: Icon }) => (
                        <Button
                          variant="custom"
                          key={key}
                          type="button"
                          title={label}
                          aria-label={label}
                          aria-pressed={view === key}
                          onClick={() => setView(key)}
                          className="grid size-10 place-items-center text-navy hover:bg-mint aria-pressed:bg-navy aria-pressed:text-white focus-visible:-outline-offset-4!"
                        >
                          <Icon size={18} aria-hidden />
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
                {mode === "all" ? (
                  <DirectoryCards jobs={visible} list={view === "list"} />
                ) : (
                  groups.map(([sector, group]) => (
                    <section className="[section+&]:mt-[1.7rem]" key={sector}>
                      <Heading
                        as="h2"
                        variant="card"
                        tone="brand"
                        className="mb-[0.6rem]"
                      >
                        {sector}
                      </Heading>
                      <DirectoryCards jobs={group} list={view === "list"} />
                    </section>
                  ))
                )}
                {!total && (
                  <div className="py-4">
                    <Paragraph className="mb-[0.7rem]">{t("empty")}</Paragraph>
                    <Button
                      variant="secondary"
                      type="button"
                      onClick={reset}
                    >
                      {t("reset")}
                    </Button>
                  </div>
                )}
                {hasMore && (
                  <Button
                    variant="secondary"
                    type="button"
                    className="mx-auto mt-[1.6rem] flex"
                    onClick={showMore}
                  >
                    {t("more")} <ArrowDown size={17} aria-hidden />
                  </Button>
                )}
              </>
            )}
          </TabPanel>
        ))}
      </div>
    </section>
  );
}
