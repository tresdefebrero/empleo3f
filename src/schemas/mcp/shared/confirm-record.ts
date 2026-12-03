import { z } from "zod";
import { idInput } from "./record";

export const confirmRecord = idInput.extend({ confirm: z.literal(true) });
