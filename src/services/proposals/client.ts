import { fetchJson, jsonBody } from "@/lib/api/client";
import { proposalReceipt } from "@/schemas/proposals/receipt";
import type { Proposal } from "@/types/proposals/contracts";

export function submitProposal(payload: Proposal, fallback: string) {
  return fetchJson(
    "/api/propuestas",
    { method: "POST", ...jsonBody(payload) },
    proposalReceipt,
    fallback,
  );
}
