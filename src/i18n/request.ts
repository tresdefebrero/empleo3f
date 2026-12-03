import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { defaultMessages } from "./messages";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const locale = await requestLocale;
  return {
    locale: hasLocale(routing.locales, locale) ? locale : routing.defaultLocale,
    messages: defaultMessages,
  };
});
