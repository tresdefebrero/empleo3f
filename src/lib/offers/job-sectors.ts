import type { JobSector } from "@/types/offers/sector";
import { patterns } from "@/constants/job-sectors";
import { foldBasicText } from "@/utils/text/fold";

export function sectorName(title: string): JobSector {
  const normalized = foldBasicText(title);
  return (
    patterns.find(({ pattern }) => pattern.test(normalized))?.name ??
    (/operari/.test(normalized) ? "Industria" : "Otras áreas")
  );
}
