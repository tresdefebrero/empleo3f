import type { JobSector } from "@/types/offers/sector";
import { patterns } from "@/constants/job-sectors";

export { sectorNames } from "@/constants/job-sectors";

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
