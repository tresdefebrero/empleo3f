import { fetchJson } from "@/lib/api/client";
import { applicationReceipt } from "@/schemas/applications/receipt";

export function submitApplication(id: string, data: FormData, fallback: string) {
  return fetchJson(
    "/api/ofertas/" + encodeURIComponent(id) + "/postular",
    { method: "POST", body: data },
    applicationReceipt,
    fallback,
  );
}
