import {
  Boxes,
  BriefcaseBusiness,
  HeartPulse,
  Shapes,
  Store,
  Truck,
  Utensils,
  Wrench,
} from "@/assets/icons";
import { sectorName, type JobSector } from "@/lib/job-sectors";
const sectorStyles = {
  Industria: {
    icon: Boxes,
    palette: "[--sector-ink:#009c98] [--sector-accent:#f5c954]",
  },
  Logística: {
    icon: Truck,
    palette: "[--sector-ink:#487ca6] [--sector-accent:#f0a33a]",
  },
  "Técnica y oficios": {
    icon: Wrench,
    palette: "[--sector-ink:#b75275] [--sector-accent:#f9ba50]",
  },
  Administración: {
    icon: BriefcaseBusiness,
    palette: "[--sector-ink:#735bab] [--sector-accent:#78c4c8]",
  },
  Comercio: {
    icon: Store,
    palette: "[--sector-ink:#c2601e] [--sector-accent:#6fbace]",
  },
  "Salud y educación": {
    icon: HeartPulse,
    palette: "[--sector-ink:#009a88] [--sector-accent:#e99cb0]",
  },
  Gastronomía: {
    icon: Utensils,
    palette: "[--sector-ink:#b45547] [--sector-accent:#f2b954]",
  },
  "Otras áreas": {
    icon: Shapes,
    palette: "[--sector-ink:#688634] [--sector-accent:#9bc9df]",
  },
} satisfies Record<JobSector, { icon: typeof Shapes; palette: string }>;

export function sector(job: { title: string }) {
  const name = sectorName(job.title);
  return { name, ...sectorStyles[name] };
}
