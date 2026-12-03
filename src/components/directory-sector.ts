import { sectorStyles } from "@/constants/ui/directory";

import { sectorName } from "@/lib/job-sectors";

export function sector(job: { title: string }) {
  const name = sectorName(job.title);
  return { name, ...sectorStyles[name] };
}
