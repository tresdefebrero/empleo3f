import { z } from "zod";

export const applicationReceipt = z.object({ ok: z.literal(true) });
