import { z } from "zod";

export const subscriptionReceipt = z.object({ message: z.string() });
