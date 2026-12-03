import type { proposalSchema } from "@/schemas/proposals/submission";
import type { z } from "zod";

export type Proposal = z.infer<typeof proposalSchema>;
