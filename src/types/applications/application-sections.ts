import type { defaults } from "@/constants/application";
import type { Job } from "@/types/offers/offer";

export type ApplicationField = Job["fields"][number] & {
  name: string;
  autocomplete: boolean;
};

export type DefaultApplicationField = (typeof defaults)[number]["name"];
