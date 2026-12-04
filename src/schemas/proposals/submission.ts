import { z } from "zod";
import { remoteLocation } from "@/constants/proposals";
import { firstJobRegistration } from "./first-job";
import { employmentProposal } from "./employment";
import { skillProposal } from "./skill";

export const proposalSchema = z
  .discriminatedUnion("type", [employmentProposal, skillProposal, firstJobRegistration])
  .refine(
    (p) =>
      p.type !== "habilidad" ||
      Boolean(p.availability || p.workSchedule || p.timeSlots?.length),
    { path: ["availability"], message: "Indicá tu disponibilidad." },
  )
  .transform((proposal) => {
    if (
      proposal.type === "empleo" &&
      (proposal.location === remoteLocation || !proposal.address)
    ) {
      return { ...proposal, address: undefined };
    }
    return proposal;
  });
