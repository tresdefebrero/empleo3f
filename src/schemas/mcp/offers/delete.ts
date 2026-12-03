import { z } from "zod";
import { revisedOffer } from "./revision";

export const offerDelete = revisedOffer.extend({ confirm: z.literal(true) });
