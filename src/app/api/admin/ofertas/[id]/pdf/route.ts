import { adminPdfResponse } from "@/lib/admin-pdf-response";
import { createOfferApplicationsPdf } from "@/services/application-pdf";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return adminPdfResponse(
    params,
    createOfferApplicationsPdf,
    "postulaciones-de-la-oferta",
  );
}
