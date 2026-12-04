import { offersHref } from "@/constants/home-sections";
import { Card } from "@/components/ui/Card";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { getTranslations } from "next-intl/server";
import { PublicBreadcrumbs, offersBreadcrumb } from "@/components/site/PublicBreadcrumbs";

import { publicApplicationPath, publicOfferPath } from "@/lib/offers/public-paths";
import type { PublicOfferRouteProps } from "@/types/offers/public-route";
import { readOfferRoute } from "../offer-route";
import { PageContainer } from "@/components/ui/PageContainer";
import { ApplyForm } from "./apply-form";

export const dynamic = "force-dynamic";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const t = await getTranslations({
    locale: (await params).locale,
    namespace: "seo.private",
  });
  return { title: t("application") };
}
export default async function ApplicationPage(props: PublicOfferRouteProps) {
  const [{ job, revision }, offersCrumb, title, t] = await Promise.all([
    readOfferRoute(props, true),
    offersBreadcrumb(),
    getTranslations("seo.private"),
    getTranslations("application"),
  ]);
  const detailHref = publicOfferPath(job);
  return (
    <main className="min-h-[70vh] bg-paper pb-14 text-navy">
      <header className="bg-mint py-7 md:py-10">
        <PageContainer>
          <PublicBreadcrumbs
            schema={false}
            items={[
              offersCrumb,
              { name: job.title, path: detailHref },
              { name: title("application"), path: publicApplicationPath(job) },
            ]}
          />
          <Paragraph variant="eyebrow" weight="semibold" className="border-t border-white pt-3">
            {t("reference", { id: job.id })}
          </Paragraph>
          <Heading as="h1" variant="display" weight="light" className="mt-2 max-w-4xl">
            {job.title}
          </Heading>
        </PageContainer>
      </header>
      <PageContainer className="mt-6 md:mt-9">
        {job.status === "open" ? (
          <ApplyForm
            job={{ id: job.id, title: job.title, fields: job.fields }}
            revision={revision}
          />
        ) : (
          <Card padding="spacious" className="max-w-2xl">
            <Heading as="h2" variant="card" className="mb-3">
              {job.status === "closed" ? t("closed") : t("unverified")}
            </Heading>
            <Paragraph>{t("unavailable")}</Paragraph>
            <Link className="mt-3 inline-block underline" href={offersHref}>
              {t("seeOther")}
            </Link>
          </Card>
        )}
      </PageContainer>
    </main>
  );
}
