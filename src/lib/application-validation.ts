import { z } from "zod";

const emailAddress = z.string().email().max(254);
const argentinaDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Argentina/Buenos_Aires",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function birthDateMax(): string {
  return argentinaDate.format(new Date());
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
  if (type === "tel") {
    const digits = value.replace(/\D/g, "");
    if (
      !/^\+?[\d\s().-]+$/.test(value) ||
      digits.length < 8 ||
      digits.length > 15
    )
      return "Ingresá un teléfono de 8 a 15 dígitos. Podés incluir el código de país.";
  }
  if (type === "date") {
    const date = new Date(value + "T00:00:00Z");
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
      value.startsWith("0000") ||
      !Number.isFinite(date.getTime()) ||
      date.toISOString().slice(0, 10) !== value
    )
      return "Ingresá una fecha válida.";
    if (/nacimiento/i.test(label) && value > birthDateMax())
      return "La fecha de nacimiento no puede ser posterior a hoy.";
  }
  return "";
}
