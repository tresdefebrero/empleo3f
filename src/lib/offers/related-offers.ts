import { directoryFacts } from "./directory-facts";
import { sectorName } from "./job-sectors";
import type { Job } from "./job-model";

function location(job: Job) {
  return directoryFacts(job)
    .location.normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLocaleLowerCase("es")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}
export function relatedOffers(
  job: Job,
  candidates: Job[],
  random = Math.random,
): Job[] {
  const category = sectorName(job.title),
    place = location(job);
  const seen = new Set([job.id]);
  const sameSector: Job[] = [],
    sameSectorAndPlace: Job[] = [],
    samePlace: Job[] = [],
    others: Job[] = [];
  for (const candidate of candidates) {
    if (candidate.status !== "open" || seen.has(candidate.id)) continue;
    seen.add(candidate.id);
    const sameLocation = !!place && location(candidate) === place;
    if (sectorName(candidate.title) === category)
      (sameLocation ? sameSectorAndPlace : sameSector).push(candidate);
    else (sameLocation ? samePlace : others).push(candidate);
  }
  const result = [...sameSectorAndPlace, ...sameSector, ...samePlace].slice(
    0,
    5,
  );
  while (result.length < 5 && others.length) {
    const i = Math.floor(random() * others.length);
    result.push(others[i]);
    others[i] = others[others.length - 1];
    others.pop();
  }
  return result;
}
