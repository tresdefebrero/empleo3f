import { recordAuditAccess } from "./admin-audit";
import type { NextRequest } from "next/server";
import { downloadAccess } from "./admin-download";
import { db } from "./db";
import type { DatabaseSync } from "node:sqlite";

export async function adminPdfResponse(
  request: NextRequest,
  params: Promise<{ id: string }>,
  generate: (database: DatabaseSync, id: string) => Promise<Uint8Array | null>,
  entityType: "application" | "offer",
) {
  const access = downloadAccess(request);
  if (access.response) return access.response;
  const { actor } = access;
  const headers = new Headers(access.headers);
  const { id } = await params;
  const database = db();
  const pdf = await generate(database, id);
  if (!pdf) return new Response(null, { status: 404, headers });
  recordAuditAccess(database, {
    actor,
    action: entityType + ".pdf_download",
    entityType,
    entityId: id,
  });
  const filename =
    entityType === "application"
      ? "ficha-de-postulacion"
      : "postulaciones-de-la-oferta";
  headers.set("Content-Type", "application/pdf");
  headers.set("Content-Disposition", `attachment; filename="${filename}.pdf"`);
  return new Response(new Uint8Array(pdf), { headers });
}
