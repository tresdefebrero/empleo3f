import { z } from "zod";

export const reviewRequest = z.object({ reviewed: z.boolean() }).strict();
