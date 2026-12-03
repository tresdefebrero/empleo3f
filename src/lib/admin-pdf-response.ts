import { authenticated } from "./admin-session";
import { db } from "./db";
import type { DatabaseSync } from "node:sqlite";

export async function adminPdfResponse(
  params: Promise<{ id: string }>,
  generate: (database: DatabaseSync, id: string) => Promise<Uint8Array | null>,
  filename: string,
) {
  const headers = new Headers({
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "sandbox",
  });
  if (!(await authenticated()))
    return new Response(null, { status: 401, headers });
  const pdf = await generate(db(), (await params).id);
  if (!pdf) return new Response(null, { status: 404, headers });
  headers.set("Content-Type", "application/pdf");
  headers.set("Content-Disposition", `attachment; filename="${filename}.pdf"`);
  return new Response(new Uint8Array(pdf), { headers });
}
