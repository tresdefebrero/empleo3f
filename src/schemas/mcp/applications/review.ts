import { reviewRequest } from "@/schemas/applications/review-request";
import { recordId } from "@/schemas/shared/record-id";

export const reviewApplication = reviewRequest.extend({ id: recordId });
