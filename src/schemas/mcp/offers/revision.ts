import { z } from "zod";
import { idInput } from "../shared/record";

export const revisedOffer = idInput.extend({
  revision: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER),
});
