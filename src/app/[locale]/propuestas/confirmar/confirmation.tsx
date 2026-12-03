"use client";

import { useActionState } from "react";
import { primary } from "@/components/municipal-styles";
import { submitConfirmation } from "./actions";

const messages: Record<string, [string, string]> = {
  valid: [
    "Confirmá tu correo",
    "Para enviar tu propuesta a la Oficina de Empleo, confirmá que esta dirección de correo es tuya.",
  ],
  confirmed: [
    "Tu propuesta pasó a revisión",
    "Confirmaste tu correo. El equipo de la Oficina de Empleo revisará tu propuesta en breve.",
  ],
  already_confirmed: [
    "Ya confirmaste esta propuesta",
    "Tu propuesta ya fue enviada a la Oficina de Empleo. No necesitás volver a confirmarla.",
  ],
  expired: [
    "El enlace venció",
    "Volvé a cargar la propuesta para recibir un nuevo correo de confirmación.",
  ],
  invalid: [
    "El enlace no es válido",
    "Abrí el enlace completo que recibiste por correo.",
  ],
};

export function Confirmation({
  token,
  initial,
}: {
  token: string;
  initial: string;
}) {
  const [state, action, pending] = useActionState(submitConfirmation, initial);
  const [title, body] = messages[state] ?? messages.invalid;
  return (
    <section aria-live="polite">
      <h1 className="mb-4 text-3xl font-semibold text-navy">{title}</h1>
      <p>{body}</p>
      {state === "valid" && (
        <form action={action} className="mt-6">
          <input type="hidden" name="token" value={token} />
          <button disabled={pending} className={primary}>
            {pending ? "Confirmando…" : "Confirmar y enviar a revisión"}
          </button>
        </form>
      )}
    </section>
  );
}
