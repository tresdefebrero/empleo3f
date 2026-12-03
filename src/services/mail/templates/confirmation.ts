import { apiTranslator } from "@/i18n/messages";
import type { Message } from "@/services/mail/message";

const t = apiTranslator("mail");

export function subscriptionConfirmation({
  to,
  verified,
  sectors,
  base,
  token,
}: {
  to: string;
  verified: boolean;
  sectors: readonly string[];
  base: string;
  token: string;
}): Message {
  const url = new URL("/api/suscripciones/confirmar", base);
  url.searchParams.set("token", token);
  return {
    to,
    subject: t(
      verified ? "subscription.changeSubject" : "subscription.subject",
    ),
    text: [
      t("subscription.sectors", {
        sectors: sectors.length
          ? sectors.join(", ")
          : t("subscription.allSectors"),
      }),
      t("subscription.action"),
      url.href,
      "",
      t("subscription.ignore"),
    ].join("\n"),
  };
}

export function proposalConfirmation({
  to,
  id,
  base,
  token,
}: {
  to: string;
  id: string;
  base: string;
  token: string;
}): Message {
  const url = new URL("/propuestas/confirmar", base);
  url.searchParams.set("token", token);
  return {
    to,
    subject: t("proposal.subject"),
    text: [t("proposal.intro", { id }), url.href, t("proposal.ignore")].join(
      "\n\n",
    ),
  };
}
