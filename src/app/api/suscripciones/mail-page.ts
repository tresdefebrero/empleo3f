import { db } from "@/database/connection";
import { confirmSubscription, unsubscribe } from "@/services/subscriptions/subscriber";

export function mailPage(
  request: Request,
  action: "confirmar" | "baja",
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
    target.set("estado", confirmSubscription(db(), token) ? "confirmada" : "vencido");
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
