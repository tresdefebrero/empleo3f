import type { offerHeadings } from "@/constants/offers";

export type OfferPart = keyof typeof offerHeadings;

export type OfferParts = Record<OfferPart, string>;

export type Chunk = { key: OfferPart | null; raw: string; value: string };
