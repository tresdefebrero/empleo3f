"use client";

import { useMemo, useState } from "react";
import { directoryPageSize } from "@/constants/pagination";
import { useDebouncedSearch } from "@/hooks/search/useDebouncedSearch";
import { sectorName } from "@/lib/offers/job-sectors";
import type { DirectorySearch } from "@/types/offers/contracts";
import type {
  DirectoryCardJob,
  DirectoryMode,
  DirectoryView,
} from "@/types/offers/directory";
import { foldText } from "@/utils/text/fold";

function searchLocations(job: DirectoryCardJob) {
  const places = job.location ? [job.location] : [];
  if (/^remot[oa]$/i.test(job.jobType)) places.push("Remoto");
  return places;
}

export function useOfferDirectory(
  jobs: DirectoryCardJob[],
  filters: DirectorySearch,
) {
  const directory = useMemo(
    () =>
      jobs.map((job) => {
        const locations = searchLocations(job);
        const sector = sectorName(job.title);
        return {
          job,
          locations,
          sector,
          searchable: foldText([job.id, job.title, ...locations, sector].join(" ")),
        };
      }),
    [jobs],
  );
  const places = useMemo(
    () =>
      [...new Set(directory.flatMap(({ locations }) => locations))].sort((a, b) =>
        a.localeCompare(b, "es"),
      ),
    [directory],
  );
  const sectors = useMemo(
    () =>
      [...new Set(directory.map(({ sector }) => sector))].sort((a, b) =>
        a.localeCompare(b, "es"),
      ),
    [directory],
  );
  const [query, setQuery] = useState(filters.q);
  const [view, setView] = useState<DirectoryView>("grid");
  const [mode, setMode] = useState<DirectoryMode>("all");
  const [order, setOrder] = useState("reference");
  const [limit, setLimit] = useState(directoryPageSize);
  const [location, setLocation] = useState(
    () => places.find((place) => foldText(place) === foldText(filters.location)) ?? "",
  );
  const [area, setArea] = useState(
    () => sectors.find((sector) => foldText(sector) === foldText(filters.sector)) ?? "",
  );
  const search = useDebouncedSearch(filters.q, (value) => {
    setQuery(value);
    setLimit(directoryPageSize);
  });

  const matches = useMemo(() => {
    const term = foldText(query.trim());
    const filtered = directory.filter(
      ({ locations, sector, searchable }) =>
        (!area || sector === area) &&
        (!location || locations.includes(location)) &&
        searchable.includes(term),
    );
    if (order === "title")
      filtered.sort(({ job: a }, { job: b }) => a.title.localeCompare(b.title, "es"));
    if (order === "location")
      filtered.sort(
        ({ job: a }, { job: b }) =>
          Number(!a.location) - Number(!b.location) ||
          a.location.localeCompare(b.location, "es") ||
          a.title.localeCompare(b.title, "es"),
      );
    return filtered;
  }, [directory, query, area, location, order]);

  const visible = matches.slice(0, limit);
  const bySector = new Map<string, DirectoryCardJob[]>();
  if (mode === "grouped") {
    for (const { job, sector } of visible) {
      const group = bySector.get(sector);
      if (group) group.push(job);
      else bySector.set(sector, [job]);
    }
  }
  const groups = sectors.flatMap((sector) => {
    const group = bySector.get(sector);
    return group ? [[sector, group] as const] : [];
  });

  return {
    search,
    places,
    location,
    sectors,
    area,
    view,
    mode,
    order,
    total: matches.length,
    available: matches.filter(({ job }) => job.status === "open").length,
    visible: visible.map(({ job }) => job),
    groups,
    hasMore: matches.length > limit,
    selectLocation(value: string) {
      setLocation(value);
      setLimit(directoryPageSize);
    },
    selectArea(value: string) {
      setArea(value);
      setLimit(directoryPageSize);
    },
    selectMode(value: DirectoryMode) {
      setMode(value);
      setLimit(directoryPageSize);
    },
    selectOrder(value: string) {
      setOrder(value);
      setLimit(directoryPageSize);
    },
    setView,
    reset() {
      search.flush("");
      setLocation("");
      setArea("");
      setLimit(directoryPageSize);
    },
    showMore() {
      setLimit((current) => current + directoryPageSize);
    },
  };
}
