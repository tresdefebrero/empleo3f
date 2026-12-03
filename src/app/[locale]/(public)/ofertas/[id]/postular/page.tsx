import { offersHref } from "@/constants/home-sections";
import { Card } from "@/components/ui/Card";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { getTranslations } from "next-intl/server";
import { PublicBreadcrumbs, offersBreadcrumb } from "@/components/site/PublicBreadcrumbs";

import { notFound } from "next/navigation";
import { jobDetails } from "@/services/offers/queries";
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
export default async function ApplicationPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  if (locale !== "es") notFound();
  const offersCrumb = await offersBreadcrumb();
  const title = await getTranslations("seo.private");
  const t = await getTranslations("application");
  const details = jobDetails(id);
  if (!details) notFound();
  const { job, revision } = details;
  const detailHref = "/ofertas/" + encodeURIComponent(id);
  return (
    <main className="min-h-[70vh] bg-paper pb-14 text-navy">
      <header className="bg-mint py-7 md:py-10">
        <PageContainer>
          <PublicBreadcrumbs
            schema={false}
            items={[
              offersCrumb,
              { name: job.title, path: detailHref },
              { name: title("application"), path: detailHref + "/postular" },
            ]}
          />
          <Paragraph className="border-t border-white pt-3 text-xs font-semibold tracking-wider uppercase">
            {t("reference", { id: job.id })}
          </Paragraph>
          <Heading as="h1" variant="displayQuiet" className="mt-2 max-w-4xl">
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
            <Heading as="h2" variant="dialog" className="mb-3">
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
