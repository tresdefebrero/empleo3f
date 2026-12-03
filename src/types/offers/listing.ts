import type { Job } from "@/types/offers/offer";

export type ApplyCalloutProps = {
  id: string;
  title: string;
  status: "open" | "closed" | "unverified";
};

export type CompactOfferHeaderProps = { id: string; title: string; status: Job["status"] };

export type OfferIndexSection = { id: string; title: string };

export type ListingSection = {
  title: string;
  id: string;
  lines: { text: string; bullet: boolean }[];
};
