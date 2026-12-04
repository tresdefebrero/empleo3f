import type { getTranslations } from "next-intl/server";

export type AdminOfferTranslations = Awaited<ReturnType<typeof getTranslations<"adminErrors">>>;
