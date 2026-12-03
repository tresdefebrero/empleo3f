import { proposalReview } from "@/schemas/proposals/review-request";
import { idInput } from "../shared/record";

export const reviewProposalInput = idInput.extend(proposalReview.shape);
