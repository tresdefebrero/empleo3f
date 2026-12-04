import { getTranslations } from "next-intl/server";
import { PageSchema } from "@/components/seo/StructuredData";
import { PublicBreadcrumbs } from "@/components/site/PublicBreadcrumbs";
import { Card } from "@/components/ui/Card";
import { Link } from "@/components/ui/Link";
import { PageContainer } from "@/components/ui/PageContainer";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { employerOfficePhone } from "@/constants/office";
import { sectionCopy, sectionMetadata } from "@/lib/seo/localized-metadata";
import { FirstJobForm } from "./FirstJobForm";

const path = "/mi-primer-empleo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return sectionMetadata(path, (await params).locale);
}

export default async function FirstJobPage() {
  const [t, nav, { title }] = await Promise.all([
    getTranslations("firstJob"), getTranslations("nav"), sectionCopy(path),
  ]);
  return (
    <main className="bg-paper text-navy">
      <PageSchema path={path} name={title} />
      <header className="border-b border-line bg-white">
        <PageContainer>
          <PublicBreadcrumbs items={[{ name: nav("employers"), path: "/empleadores" }, { name: nav("firstJob"), path }]} />
          <div className="max-w-3xl py-6 sm:py-10">
            <Heading as="h1" variant="display">{title}</Heading>
            <Paragraph variant="lead" tone="secondary" className="mt-4">{t("intro")}</Paragraph>
          </div>
        </PageContainer>
      </header>
      <PageContainer className="grid items-start gap-6 py-7 sm:py-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <FirstJobForm />
        <Card as="aside" variant="tinted" padding="spacious">
          <Heading as="h2" variant="card">{t("nextTitle")}</Heading>
          <Paragraph variant="reading" className="my-3">{t("nextSteps")}</Paragraph>
          <Link variant="inline" navigation="native" href={employerOfficePhone.whatsapp}>
            {t("whatsapp", { number: employerOfficePhone.label })}
          </Link>
        </Card>
      </PageContainer>
    </main>
  );
}
