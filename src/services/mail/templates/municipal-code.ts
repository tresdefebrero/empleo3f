import { municipalCodeMinutes } from "@/constants/auth/municipal-otp";
import { apiTranslator } from "@/i18n/messages";
import type { Message } from "@/types/mail/message";

export function municipalCodeMessage(to: string, code: string): Message {
  const t = apiTranslator("mail");
  return {
    to,
    subject: t("municipalCode.subject"),
    text: t("municipalCode.body", { code, minutes: municipalCodeMinutes }),
  };
}
