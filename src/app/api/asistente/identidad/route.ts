import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { challenge, verifyCode, visitor } from "@/services/identity";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  const data = await request.json().catch(() => null);
  if (data?.email) {
    const email = z.string().trim().email().max(254).safeParse(data.email);
    if (!email.success)
      return NextResponse.json(
        { error: "Ingresá un correo válido." },
        { status: 400 },
      );
    return NextResponse.json(
      { challenge: challenge(db(), email.data.toLowerCase()) },
      { status: 202 },
    );
  }
  if (
    typeof data?.challenge !== "string" ||
    typeof data.code !== "string" ||
    !/^\d{6}$/.test(data.code)
  )
    return NextResponse.json(
      { error: "Ingresá el código de seis dígitos." },
      { status: 400 },
    );
  const token = verifyCode(db(), data.challenge, data.code);
  if (!token)
    return NextResponse.json(
      { error: "El código es incorrecto o venció. Podés solicitar uno nuevo." },
      { status: 400 },
    );
  const res = NextResponse.json({
    verified: true,
    remaining: visitor(db(), token).remaining,
  });
  res.cookies.set("empleo_consultas", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: request.nextUrl.protocol === "https:",
    path: "/",
    maxAge: 2592000,
  });
  return res;
}
