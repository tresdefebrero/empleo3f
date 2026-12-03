import { type JobSector } from "@/constants/job-sectors";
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

export const grid =
  "grid grid-cols-4 gap-[clamp(0.8rem,1.6vw,1.3rem)] max-[1000px]:grid-cols-3 max-[760px]:grid-cols-2 max-[500px]:grid-cols-1";

export const chip =
  "rounded-full border border-transparent bg-aqua px-[0.85rem] py-[0.32rem] text-[0.76rem] leading-[1.45] font-semibold text-[#123f5a] transition-colors duration-150 hover:bg-[#92cde5] aria-pressed:bg-[#215674] aria-pressed:text-white";

export const tabStyle =
  "border-b-4 border-transparent px-[0.05rem] pt-[0.98rem] pb-[0.74rem] text-[clamp(0.91rem,1.4vw,1.02rem)] leading-[1.35] font-[550] text-[#496172] aria-selected:border-aqua aria-selected:font-bold aria-selected:text-navy max-[500px]:pt-[0.8rem]";

export const sectorStyles = {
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
