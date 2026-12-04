import { Card } from "@/components/ui/Card";
import { PageContainer } from "@/components/ui/PageContainer";
import { Skeleton } from "@/components/ui/Skeleton";
import { Paragraph } from "@/components/ui/Typography";
import { getTranslations } from "next-intl/server";
import {
  OfferDetailGrid,
  OfferDetailHero,
  OfferDetailMain,
  OfferDetailSummary,
} from "./OfferDetailLayout";

export default async function LoadingOffer() {
  const t = await getTranslations("offer");
  return (
    <OfferDetailMain aria-busy="true">
      <Paragraph role="status" className="sr-only">{t("loading")}</Paragraph>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <OfferDetailHero>
          <Skeleton className="h-5 w-44 max-w-full" />
          <OfferDetailSummary>
            <div className="space-y-4">
              <Skeleton className="h-10 w-4/5 sm:h-14" />
              <Skeleton className="h-4 w-3/4" />
              <div className="flex gap-2">
                <Skeleton className="h-6 w-32 rounded-full" />
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
            </div>
            <div className="space-y-2 md:w-52">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-11 w-44 max-w-full" />
            </div>
          </OfferDetailSummary>
        </OfferDetailHero>
        <div className="border-b border-slate-200 bg-slate-50">
          <PageContainer className="flex min-h-12 items-center justify-between">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-24" />
          </PageContainer>
        </div>
        <OfferDetailGrid>
          <div className="order-2 space-y-3 self-start md:order-none md:col-span-2 lg:col-span-1">
            <Skeleton className="h-5 w-28 max-w-full" />
            <div className="flex gap-3 lg:grid">
              <Skeleton className="h-4 w-32 max-w-full" />
              <Skeleton className="h-4 w-24 max-w-full" />
            </div>
          </div>
          <div className="order-3 min-w-0 space-y-8 md:order-none md:col-start-1 lg:col-start-2">
            {[0, 1, 2].map((section) => (
              <div key={section} className="space-y-3">
                <Skeleton className="h-6 w-2/5" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            ))}
          </div>
          <Card
            variant="tinted"
            className="order-4 space-y-3 self-start md:order-none md:col-start-2 md:row-start-2 lg:col-start-3 lg:row-start-1"
          >
            <Skeleton className="h-6 w-4/5" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-11 w-32 rounded-full" />
          </Card>
        </OfferDetailGrid>
      </div>
    </OfferDetailMain>
  );
}
