import { patterns, type JobSector } from "@/constants/job-sectors";

export { sectorNames, type JobSector } from "@/constants/job-sectors";

export function sectorName(title: string): JobSector {
  const normalized = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  return (
    patterns.find(({ pattern }) => pattern.test(normalized))?.name ??
    (/operari/.test(normalized) ? "Industria" : "Otras áreas")
  );
}
