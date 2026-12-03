import { sectorStyles } from "./Directory.styles";

import { sectorName } from "@/lib/offers/job-sectors";

export function sector(job: { title: string }) {
  const name = sectorName(job.title);
  return { name, ...sectorStyles[name] };
}
