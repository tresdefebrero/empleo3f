import { db } from "@/database/connection";
import type { NextRequest } from "next/server";
import { adminPdfResponse } from "@/lib/api/admin-pdf";
import { createOfferApplicationsPdf } from "@/services/applications/application-pdf";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  return adminPdfResponse(request, params, (id) => createOfferApplicationsPdf(db(), id), "offer");
}
