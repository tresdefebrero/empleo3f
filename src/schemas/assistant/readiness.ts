import { z } from "zod";
import { assistantQuota } from "./quota";

export const assistantReady = assistantQuota.extend({ ready: z.literal(true) });
