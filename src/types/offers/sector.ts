import type { patterns } from "@/constants/job-sectors";

export type JobSector = (typeof patterns)[number]["name"] | "Otras áreas";
