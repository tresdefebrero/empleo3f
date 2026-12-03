import { NextRequest, NextResponse } from "next/server";
import { ask } from "@/services/assistant";
import { visitor } from "@/services/identity";
import { whatsapp } from "@/services/questions";
import { db, listJobs } from "@/lib/db";

export const runtime = "nodejs";
export function GET(req: NextRequest) {
  const session = visitor(db(), req.cookies.get("empleo_consultas")?.value);
  return NextResponse.json(
    { verified: !!session.id, remaining: session.remaining },
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function POST(req: NextRequest) {
  const data = await req.json().catch(() => null);
  if (
    typeof data?.question !== "string" ||
    !data.question.trim() ||
    data.question.length > 450
  )
    return NextResponse.json(
      { error: "Escribí una pregunta de hasta 450 caracteres." },
      { status: 400 },
    );
  const session = visitor(db(), req.cookies.get("empleo_consultas")?.value);
  const result = await ask(db(), session.id, data.question, listJobs());
  if (result === "verify")
    return NextResponse.json(
      { error: "Verificá tu correo para hacer preguntas personales." },
      { status: 401 },
    );
  return result
    ? NextResponse.json(result)
    : NextResponse.json({ remaining: 0, whatsapp }, { status: 429 });
}
