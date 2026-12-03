import { z } from "zod";
import { idInput } from "../shared/record";

export const applicationDetailInput = idInput.extend({
  full: z.boolean().default(false),
});
