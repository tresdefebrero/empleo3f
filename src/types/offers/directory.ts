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
