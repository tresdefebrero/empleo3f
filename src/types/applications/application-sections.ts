import type { Job } from "@/types/offers/offer";

export type ApplicationField = Job["fields"][number] & {
  name: string;
  autocomplete: boolean;
};
