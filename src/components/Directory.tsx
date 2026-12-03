"use client";
import { homeSections } from "@/constants/home-sections";
import type { DirectorySearch } from "@/schemas/offers/directory-search";
import { Form } from "@/components/ui/FormLayout";
import { Label } from "@/components/ui/Label";
import { directoryPageSize } from "@/constants/pagination";

import { Heading, Paragraph } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Controls";

import { useMemo, useRef, useState } from "react";
import { ArrowDown, LayoutGrid, List, Search, MapPin } from "@/assets/icons";
import { useTranslations } from "next-intl";

import { PageContainer } from "@/components/ui/PageContainer";
import { Tabs, TabPanel } from "@/components/ui/Tabs";
import { sectorName } from "@/lib/offers/job-sectors";
import { DirectoryJobCard } from "./DirectoryJobCard";
import { useDebouncedSearch } from "@/hooks/search/useDebouncedSearch";
import { SearchInput } from "./ui/search";
import { SelectInput } from "./ui/ApplicationInputs";

const grid =
  "grid grid-cols-4 gap-[clamp(0.8rem,1.6vw,1.3rem)] max-[1000px]:grid-cols-3 max-[760px]:grid-cols-2 max-[500px]:grid-cols-1";

type CardJob = {
  id: string;
  title: string;
  location: string;
  status: string;
  schedule: string;
  jobType: string;
};
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

function searchLocations(job: CardJob) {
  const places = job.location ? [job.location] : [];
  if (/^remot[oa]$/i.test(job.jobType)) places.push("Remoto");
  return places;
}
export default function Directory({
  jobs,
  filters,
}: {
  jobs: CardJob[];
  filters: DirectorySearch;
}) {
  const t = useTranslations("home");
  const [query, setQuery] = useState(filters.q);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [order, setOrder] = useState("reference");
  const layout = view === "grid" ? grid : "grid grid-cols-1 gap-3";
  const places = useMemo(
    () =>
      [...new Set(jobs.flatMap(searchLocations))].sort((a, b) =>
        a.localeCompare(b, "es"),
      ),
    [jobs],
  );
  const [location, setLocation] = useState(
    () =>
      places.find(
        (place) => normalize(place) === normalize(filters.location),
      ) ?? "",
  );
  const [mode, setMode] = useState<"all" | "grouped">("all");
  const [limit, setLimit] = useState(directoryPageSize);
  const search = useDebouncedSearch(filters.q, (value) => {
    setQuery(value);
    setLimit(directoryPageSize);
  });
  const results = useRef<HTMLDivElement>(null);
  const allSectors = useMemo(
    () =>
      [...new Set(jobs.map((job) => sectorName(job.title)))].sort((a, b) =>
        a.localeCompare(b, "es"),
      ),
    [jobs],
  );
  const [area, setArea] = useState(
    () =>
      allSectors.find(
        (name) => normalize(name) === normalize(filters.sector),
      ) ?? "",
  );
  const matches = useMemo(() => {
    const term = normalize(query.trim());
    const filtered = jobs.filter(
      (job) =>
        (!area || sectorName(job.title) === area) &&
        (!location || searchLocations(job).includes(location)) &&
        normalize(
          [
            job.id,
            job.title,
            ...searchLocations(job),
            sectorName(job.title),
          ].join(" "),
        ).includes(term),
    );
    if (order === "title")
      filtered.sort((a, b) => a.title.localeCompare(b.title, "es"));
    if (order === "location")
      filtered.sort(
        (a, b) =>
          Number(!a.location) - Number(!b.location) ||
          a.location.localeCompare(b.location, "es") ||
          a.title.localeCompare(b.title, "es"),
      );
    return filtered;
  }, [jobs, query, area, location, order]);
  const available = matches.filter((job) => job.status === "open").length;
  const visible = matches.slice(0, limit);
  const chooseArea = (next: string) => {
    setArea(next);
    setLimit(directoryPageSize);
  };
  const switchMode = (next: typeof mode) => {
    setMode(next);
    setLimit(directoryPageSize);
  };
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
              className="mb-[0.85rem] text-[clamp(1.45rem,2.55vw,2.2rem)] leading-[1.2] font-normal tracking-[-0.035em] text-navy"
            >
              <Label htmlFor="jobdir-search">{t("searchPrompt")}</Label>
            </Heading>
            <div className="flex min-w-0 items-stretch rounded-md border border-[#96a8b1] bg-white text-navy [&_:focus-visible]:outline-offset-[-3px]!">
              <div className="relative w-[9.75rem] shrink-0 border-r border-line sm:w-[min(30%,17rem)]">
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
                  onChange={(value) => {
                    setLocation(value);
                    setLimit(directoryPageSize);
                  }}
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
                className="min-w-11 shrink-0 rounded-l-none px-3! font-[650] tracking-[0.045em] uppercase sm:px-7!"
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
              onClick={() => chooseArea("")}
            >
              {t("allSectors")}
            </Button>
            {allSectors.map((s) => (
              <Button
                variant="filterChip"
                key={s}
                type="button"
                aria-pressed={area === s}
                onClick={() => chooseArea(area === s ? "" : s)}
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
          onChange={switchMode}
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
                  <Paragraph variant="emphasis" aria-live="polite">
                    {t("availableCount", { count: available })}
                    {matches.length > available && (
                      <span className="ml-2 text-sm font-normal">
                        {t("unverifiedCount", {
                          count: matches.length - available,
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
                      onChange={(next) => {
                        setOrder(next);
                        setLimit(directoryPageSize);
                      }}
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
                  <div className={layout}>
                    {visible.map((job) => (
                      <DirectoryJobCard
                        key={job.id}
                        job={job}
                        list={view === "list"}
                      />
                    ))}
                  </div>
                ) : (
                  allSectors.map((s) => {
                    const group = visible.filter(
                      (job) => sectorName(job.title) === s,
                    );
                    return (
                      group.length > 0 && (
                        <section className="[section+&]:mt-[1.7rem]" key={s}>
                          <Heading
                            as="h2"
                            className="mb-[0.6rem] text-xl font-[650] text-navy"
                          >
                            {s}
                          </Heading>
                          <div className={layout}>
                            {group.map((job) => (
                              <DirectoryJobCard
                                key={job.id}
                                job={job}
                                list={view === "list"}
                              />
                            ))}
                          </div>
                        </section>
                      )
                    );
                  })
                )}
                {!matches.length && (
                  <div className="py-4">
                    <Paragraph className="mb-[0.7rem]">{t("empty")}</Paragraph>
                    <Button
                      variant="secondary"
                      type="button"
                      onClick={() => {
                        search.flush("");
                        setLocation("");
                        chooseArea("");
                      }}
                    >
                      {t("reset")}
                    </Button>
                  </div>
                )}
                {matches.length > limit && (
                  <Button
                    variant="secondary"
                    type="button"
                    className="mx-auto mt-[1.6rem] flex"
                    onClick={() => setLimit((n) => n + directoryPageSize)}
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
