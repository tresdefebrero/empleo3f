import type { getTranslations } from "next-intl/server";

export type Errors = Awaited<ReturnType<typeof getTranslations<"adminErrors">>>;
