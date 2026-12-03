import { z } from "zod";
import { db } from "@/lib/db";
import { sectorNames } from "@/lib/job-sectors";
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
  const categories = z
    .array(
      z.string().refine((value) => sectorNames.some((name) => name === value)),
    )
    .max(sectorNames.length)
    .optional()
    .default([])
    .safeParse(body?.categories);
  if (!categories.success)
    return Response.json(
      { error: "Elegí sectores válidos para tus alertas." },
      { status: 400 },
    );
  subscribe(db(), email.data.toLowerCase(), Date.now(), categories.data);
  return Response.json(
    {
      message:
        "Si es necesario confirmar tu selección, vas a recibir un enlace por correo.",
    },
    { status: 202 },
  );
}
