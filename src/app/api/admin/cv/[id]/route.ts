import { db } from "@/lib/db";
import { authenticated } from "@/lib/admin-session";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await authenticated()))
    return new Response(null, {
      status: 401,
      headers: { "Cache-Control": "no-store" },
    });
  const row = db()
    .prepare("SELECT cv FROM applications WHERE id=?")
    .get((await params).id);
  if (!row)
    return new Response(null, {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  return new Response(new Uint8Array(row.cv as Uint8Array), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="curriculum.pdf"',
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "sandbox",
    },
  });
}
