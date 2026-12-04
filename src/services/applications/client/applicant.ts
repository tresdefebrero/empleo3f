import { decodeJson, fetchJson, jsonBody } from "@/lib/api/client";
import { dismissalRequest } from "@/schemas/applications/dismissal-request";
import { dismissalResponse } from "@/schemas/applications/dismissal-response";
import { emailRequest } from "@/schemas/applications/email-request";
import { emailResponse } from "@/schemas/applications/email-response";
import { applicantsResponse } from "@/schemas/applications/list-response";
import type { ApplicantPageMessages, ApplicantsRequest } from "@/types/applications/applicants-dialog";
import type { TableSort } from "@/types/tables/sort";
import type { EmailRequest } from "@/types/applications/contracts";
import { adminApplicationPath } from "./paths";

export function sendApplicantEmail(id: string, request: EmailRequest, fallback: string) {
  return fetchJson(
    adminApplicationPath(id) + "/email",
    { method: "POST", ...jsonBody(emailRequest.parse(request)) },
    emailResponse,
    fallback,
  );
}

export function requestApplicantDismissal(
  endpoint: string,
  applicationId: string,
  dismissed: boolean,
  fallback: string,
) {
  return fetchJson(
    endpoint,
    {
      method: "POST",
      ...jsonBody(dismissalRequest.parse({ applicationId, dismissed })),
    },
    dismissalResponse,
    fallback,
  );
}

export async function fetchApplicantPage(
  endpoint: string,
  request: Pick<ApplicantsRequest, "app" | "page">,
  sort: TableSort,
  signal: AbortSignal,
  messages: ApplicantPageMessages,
) {
  const query = new URLSearchParams(
    request.app ? { app: request.app } : { page: String(request.page) },
  );
  query.set("orden", sort.orden);
  query.set("dir", sort.dir);
  const response = await fetch(endpoint + "?" + query, {
    cache: "no-store",
    signal,
  });
  const fallback =
    response.status === 404
      ? messages.missing
      : response.status === 401 || response.status === 403
        ? messages.expired
        : messages.failed;
  return decodeJson(response, applicantsResponse, fallback);
}
