import { z } from "zod";

export const emailAddress = z.string().email().max(254);
