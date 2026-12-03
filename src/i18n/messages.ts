import { createTranslator } from "next-intl";
import messages from "@/messages/es.json";
import { routing } from "./routing";

export const defaultMessages = messages;

export function apiTranslator<
  Namespace extends
    | "adminApplicationFeedback"
    | "application"
    | "assistant"
    | "proposalForm"
    | "subscription",
>(namespace: Namespace) {
  return createTranslator({
    locale: routing.defaultLocale,
    messages: defaultMessages,
    namespace,
  });
}
