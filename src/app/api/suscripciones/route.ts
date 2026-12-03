import { z } from "zod";
import { db } from "@/lib/db";
import { subscribe } from "@/services/subscriptions";
export const runtime = "nodejs";
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = z.string().trim().email().max(254).safeParse(body?.email);
  if (!email.success)
    return Response.json(
      { error: "Ingresá un correo válido." },
      { status: 400 },
    );
  subscribe(db(), email.data.toLowerCase());
  return Response.json(
    {
      message:
        "Si tu correo todavía necesita confirmación, vas a recibir un enlace para activar las alertas.",
    },
    { status: 202 },
  );
}
