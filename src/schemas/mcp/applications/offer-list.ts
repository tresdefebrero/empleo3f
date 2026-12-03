import { applicantsQuery } from "@/schemas/applications/list-request";
import { recordId } from "@/schemas/shared/record-id";
import { page } from "../shared/query";

export const applicantList = applicantsQuery
  .extend({ id: recordId, page })
  .strict();
