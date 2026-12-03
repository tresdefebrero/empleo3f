import { z } from "zod";
import { jobSchema } from "@/schemas/offers/input";

export const offerInput = jobSchema.strict();
export const offerCreate = z.object({ offer: offerInput }).strict();
