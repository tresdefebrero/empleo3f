import { idParams } from "@/schemas/shared/record-params";
import type { NextRequest } from "next/server";
import { downloadAccess } from "./admin-download";
import { db } from "@/services/database/connection";
import type { Database } from "@/services/database/connection";

export async function adminPdfResponse(
  request: NextRequest,
  params: Promise<{ id: string }>,
  generate: (database: Database, id: string) => Promise<Uint8Array | null>,
  entityType: "application" | "offer",
) {
  const access = await downloadAccess(request);
  if (access.response) return access.response;
  const headers = new Headers(access.headers);
  const route = idParams.safeParse(await params);
  if (!route.success) return new Response(null, { status: 404, headers });
  const { id } = route.data;
  const database = db();
  const pdf = await generate(database, id);
  if (!pdf) return new Response(null, { status: 404, headers });
  const filename =
    entityType === "application"
      ? "ficha-de-postulacion"
      : "postulaciones-de-la-oferta";
  headers.set("Content-Type", "application/pdf");
  headers.set("Content-Disposition", `attachment; filename="${filename}.pdf"`);
  return new Response(new Uint8Array(pdf), { headers });
}
