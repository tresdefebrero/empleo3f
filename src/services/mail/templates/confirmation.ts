import type { Proposal } from "@/types/proposals/contracts";
import type { Message } from "@/types/mail/message";
import { apiTranslator } from "@/i18n/messages";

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
  kind,
  base,
  token,
}: {
  to: string;
  id: string;
  kind?: Proposal["type"];
  base: string;
  token: string;
}): Message {
  const url = new URL("/propuestas/confirmar", base);
  url.searchParams.set("token", token);
  const message = kind === "primer-empleo" ? "firstJob" : "proposal";
  return {
    to,
    subject: t(`${message}.subject`),
    text: [t(`${message}.intro`, { id }), url.href, t(`${message}.ignore`)].join(
      "\n\n",
    ),
  };
}
