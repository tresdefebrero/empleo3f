import { getTranslations } from "next-intl/server";
import { Skeleton } from "./Skeleton";
import { PageContainer } from "./PageContainer";
import { Paragraph } from "./Typography";

export async function RouteLoading() {
  const t = await getTranslations("controls");
  return (
    <PageContainer className="min-h-48 py-8" aria-busy="true">
      <Paragraph role="status" variant="small" tone="muted">
        {t("loadingPage")}
      </Paragraph>
      <div
        aria-hidden
        className="mt-4 grid max-w-2xl gap-3 motion-safe:animate-pulse"
      >
        <Skeleton className="h-7 w-2/5" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    </PageContainer>
  );
}
