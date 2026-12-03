import { z } from "zod";
import { timeSlots, workSchedules } from "@/constants/proposals";
import { proposalFields, proposalLine } from "./fields";

export const skillProposal = z
  .object({
    ...proposalFields,
    type: z.literal("habilidad"),
    audience: proposalLine(1000),
    workSchedule: z.enum(workSchedules).optional(),
    timeSlots: z.array(z.enum(timeSlots)).max(timeSlots.length).optional(),
  })
  .strict();
