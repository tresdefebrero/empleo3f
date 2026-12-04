import { createTranslator } from "next-intl";
import messages from "@/messages/es.json";
import { routing } from "./routing";

export const defaultMessages = messages;

export function apiTranslator<
  Namespace extends
    | "adminErrors"
    | "adminApplicationFeedback"
    | "adminSessions"
    | "api"
    | "mail"
    | "cvPrompt"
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
