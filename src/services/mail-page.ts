import { db } from "../lib/db";
import { confirm, unsubscribe } from "./subscriptions";

export const mailActions = {
  confirmar: "Confirmar mi suscripción",
  baja: "Cancelar mi suscripción",
} as const;

export function mailPage(
  request: Request,
  action: keyof typeof mailActions,
  submit = false,
) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  const target = new URLSearchParams();
  if (!/^[0-9a-f]{64}$/.test(token)) {
    target.set("estado", "invalido");
  } else if (!submit) {
    target.set("token", token);
  } else if (action === "baja") {
    target.set("estado", unsubscribe(db(), token) ? "baja" : "sin-suscripcion");
  } else {
    target.set("estado", confirm(db(), token) ? "confirmada" : "vencido");
  }
  return new Response(null, {
    status: 303,
    headers: {
      Location: "/alertas/" + action + "?" + target.toString(),
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
}
