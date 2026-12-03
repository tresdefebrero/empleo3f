import { offersHref } from "@/constants/home-sections";
import { dayMs, minuteMs } from "@/constants/time";
import { whatsapp } from "@/constants/office";

export const official = { href: offersHref, label: "Ver todas las ofertas" };

export const cacheDays = 30 * dayMs;

export const localFallbackMs = 2 * minuteMs;

export const contact = {
  href: whatsapp,
  label: "Escribir a la Oficina de Empleo",
};

export const browse = { href: offersHref, label: "Ver ofertas" };
