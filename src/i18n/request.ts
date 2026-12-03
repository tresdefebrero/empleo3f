import { getRequestConfig } from "next-intl/server";
import { defaultMessages } from "./messages";
import { routing } from "./routing";

export default getRequestConfig(async () => ({
  locale: routing.defaultLocale,
  messages: defaultMessages,
}));
