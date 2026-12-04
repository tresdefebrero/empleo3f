import { emailAddress } from "@/schemas/shared/email-address";
import { phoneNumber } from "@/schemas/shared/phone-number";
import { parseIsoDate } from "@/utils/date/date-only";
import { formatArgentinaDate } from "@/utils/date/format";

export function birthDateLimit(label: string, now = Date.now()) {
  return /nacimiento/i.test(label) ? formatArgentinaDate(now) : undefined;
}

export function applicationFieldError(
  type: string,
  label: string,
  raw: string,
): string {
  const value = raw.trim();
  if (!value) return "";
  if (type === "email" && !emailAddress.safeParse(value).success)
    return "Ingresá un correo electrónico válido.";
  if (type === "tel" && !phoneNumber.safeParse(value).success)
    return "Ingresá un teléfono de 8 a 15 dígitos. Podés incluir el código de país.";
  if (type === "date") {
    if (!parseIsoDate(value)) return "Ingresá una fecha válida.";
    const limit = birthDateLimit(label);
    if (limit && value > limit)
      return "La fecha de nacimiento no puede ser posterior a hoy.";
  }
  return "";
}
