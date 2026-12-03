import type { OfferStatus, Publication } from "@/types/offers/contracts";

export type Job = {
  id: string;
  title: string;
  description: string;
  location: string;
  source: string;
  status: OfferStatus;
  fields: {
    label: string;
    type: string;
    required: boolean;
    options?: string[];
  }[];
};

export type JobStateChange =
  | { publication: Publication; from?: Publication }
  | { status: Job["status"] };
