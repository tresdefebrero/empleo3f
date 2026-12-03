import { z } from "zod";

export const offerPublication = z.enum(["draft", "published", "archived"]);
export type Publication = z.infer<typeof offerPublication>;
