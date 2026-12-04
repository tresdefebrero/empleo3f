import { proposalReview } from "@/schemas/proposals/review-request";
import { confirmRecord } from "../shared/confirm-record";

export const reviewProposalInput = confirmRecord.extend(proposalReview.shape);
