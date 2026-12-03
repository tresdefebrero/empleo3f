import { dismissalRequest } from "@/schemas/applications/dismissal-request";
import { recordId } from "@/schemas/shared/record-id";

export const dismissApplication = dismissalRequest.extend({ id: recordId });
