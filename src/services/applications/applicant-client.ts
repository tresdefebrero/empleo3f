import { fetchJson, jsonBody } from "@/lib/api/client";
import { dismissalRequest } from "@/schemas/applications/dismissal-request";
import { dismissalResponse } from "@/schemas/applications/dismissal-response";
import { emailRequest } from "@/schemas/applications/email-request";
import { emailResponse } from "@/schemas/applications/email-response";
import type { EmailRequest } from "@/types/applications/contracts";

export function sendApplicantEmail(id: string, request: EmailRequest, fallback: string) {
  return fetchJson(
    "/api/admin/postulaciones/" + encodeURIComponent(id) + "/email",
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
