import type { Ref } from "react";
import type { Applicant } from "./contracts";

export type ApplicantRowProps = {
  application: Applicant;
  endpoint: string;
  shareRoute: string;
  highlight: boolean;
  rowRef?: Ref<HTMLTableRowElement>;
  onChanged: (dismissed: boolean) => void;
  onReviewed: (date: string | null) => void;
};

export type ApplicantEmailProps = { id: string; formId: string };

export type ApplicantRowActionOptions = Pick<Applicant, "id" | "name" | "dismissed"> &
  Pick<ApplicantRowProps, "endpoint" | "shareRoute" | "onChanged">;
