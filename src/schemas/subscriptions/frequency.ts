import { z } from "zod";

export const newsletterFrequency = z.enum(["daily", "weekly"]);
