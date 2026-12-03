import type { ApplicationField } from "./application-sections";
import type { Job } from "@/types/offers/offer";

export type ApplicationReviewRow = { label: string; value: string };

export type ApplyFormProps = {
  job: Pick<Job, "id" | "title" | "fields">;
  revision: number;
};

export type ApplyQuestionProps = {
  field: ApplicationField;
  jobTitle: string;
};
