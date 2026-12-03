import type { statusLabels } from "@/constants/proposals";

export type ProposalStatus = keyof typeof statusLabels;

export type ProposalDelivery = (
  message: { to: string; subject: string; text: string },
  id: string,
) => Promise<void>;
