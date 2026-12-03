import { z } from "zod";

export const errorResponse = z.object({ error: z.string().min(1) });
