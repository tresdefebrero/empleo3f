import type { LucideIcon } from "@/assets/icons";
import type { DirectorySearch } from "@/types/offers/contracts";
import type { Job } from "@/types/offers/offer";

export type DirectoryCardJob = {
  id: string;
  title: string;
  status: string;
  location: string;
  schedule: string;
  jobType: string;
};

export type DirectorySource = { location: string; description: string; title: string };

export type Candidate = Pick<Job, "id" | "title" | "location" | "status"> &
  Partial<Pick<Job, "description">>;

export type DirectoryMode = "all" | "grouped";

export type DirectoryView = "grid" | "list";

export type JobDirectoryProps = { filters: DirectorySearch };

export type DirectoryProps = JobDirectoryProps & { jobs: DirectoryCardJob[] };

export type DirectoryCardsProps = { jobs: DirectoryCardJob[]; list: boolean };

export type DirectoryJobCardProps = { job: DirectoryCardJob; list: boolean };

export type JobFactProps = {
  icon: LucideIcon;
  label: string;
  value: string;
};
