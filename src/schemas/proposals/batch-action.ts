import { z } from "zod";

export const proposalBatchAction = z.enum(["approve", "reject"]);
