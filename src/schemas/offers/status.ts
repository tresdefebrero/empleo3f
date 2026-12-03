import { z } from "zod";

export const offerStatus = z.enum(["open", "closed", "unverified"]);
export type OfferStatus = z.infer<typeof offerStatus>;
