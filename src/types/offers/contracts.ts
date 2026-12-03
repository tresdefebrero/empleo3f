import type { directorySearchSchema } from "@/schemas/offers/directory-search";
import type { jobSchema } from "@/schemas/offers/input";
import type { offerPublication } from "@/schemas/offers/publication";
import type { offerStatus } from "@/schemas/offers/status";
import type { z } from "zod";

export type DirectorySearch = z.infer<typeof directorySearchSchema>;

export type JobInput = z.infer<typeof jobSchema>;

export type Publication = z.infer<typeof offerPublication>;

export type OfferStatus = z.infer<typeof offerStatus>;
