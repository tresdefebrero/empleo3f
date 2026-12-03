import { z } from "zod";

export const reviewQuery = z.object({ details: z.enum(["0", "1"]).optional() });
