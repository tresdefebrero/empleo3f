import { z } from "zod";

export const offerStatus = z.enum(["open", "closed", "unverified"]);
