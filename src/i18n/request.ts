import { getRequestConfig } from "next-intl/server";
import { defaultMessages } from "./messages";
import { defaultLocale } from "./locales";

export default getRequestConfig(async () => ({
  locale: defaultLocale,
  messages: defaultMessages,
}));
