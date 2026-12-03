import { directoryFacts } from "./directory-facts";
import { sectorName } from "./job-sectors";
import type { Job } from "./job-model";

type Candidate = Pick<Job, "id" | "title" | "location" | "status"> &
  Partial<Pick<Job, "description">>;

function location(job: Candidate) {
  const place =
    job.description === undefined
      ? job.location
      : directoryFacts({
          title: job.title,
          location: job.location,
          description: job.description,
        }).location;
  return place
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .toLocaleLowerCase("es")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}
export function relatedOffers<T extends Candidate>(
  job: Job,
  candidates: T[],
  random = Math.random,
): T[] {
  const category = sectorName(job.title),
    place = location(job);
  const seen = new Set([job.id]);
  const sameSector: T[] = [],
    sameSectorAndPlace: T[] = [],
    samePlace: T[] = [],
    others: T[] = [];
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
