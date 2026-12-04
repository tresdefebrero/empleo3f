import { getTranslations } from "next-intl/server";
import { EmployerIllustration } from "@/assets/illustrations/EmployerIllustration";
import { PageSchema } from "@/components/seo/StructuredData";
import { PublicBreadcrumbs } from "@/components/site/PublicBreadcrumbs";
import { Card } from "@/components/ui/Card";
import { Link } from "@/components/ui/Link";
import { PageContainer } from "@/components/ui/PageContainer";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { employerLinks } from "@/constants/navigation/employment";
import { employerOfficeEmail, employerOfficePhone } from "@/constants/office";
import { sectionCopy, sectionMetadata } from "@/lib/seo/localized-metadata";
import { EmployerPrograms } from "./EmployerPrograms";

const path = "/empleadores";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return sectionMetadata(path, (await params).locale);
}

export default async function EmployersPage() {
  const [t, { title }] = await Promise.all([getTranslations("employers"), sectionCopy(path)]);
  return (
    <main className="bg-paper text-navy">
      <PageSchema path={path} name={title} />
      <header className="border-b border-line bg-white">
        <PageContainer>
          <PublicBreadcrumbs items={[{ name: t("breadcrumb"), path }]} />
          <div className="grid items-center gap-2 pb-6 pt-3 sm:grid-cols-[3fr_2fr] sm:gap-6 sm:py-9">
            <div>
              <Heading as="h1" variant="display">{title}</Heading>
              <Paragraph variant="lead" tone="secondary" className="my-4 max-w-xl">{t("intro")}</Paragraph>
              <div className="flex flex-wrap gap-3">
                <Link variant="primary" href="/propuestas/empleo">{t("propose")}</Link>
                <Link variant="secondary" navigation="native" href="#programas">{t("browse")}</Link>
              </div>
            </div>
            <div className="mx-auto w-44 sm:w-full"><EmployerIllustration /></div>
          </div>
        </PageContainer>
      </header>
      <PageContainer className="grid gap-9 py-8 sm:gap-12 sm:py-12">
        <section id="como-funciona" className="scroll-mt-20">
          <Heading as="h2" variant="section">{t("process.title")}</Heading>
          <ol className="mt-5 grid list-decimal gap-x-8 gap-y-4 pl-6 marker:font-bold sm:grid-cols-3">
            {(["propose", "confirm", "publish"] as const).map((step) => (
              <li key={step}>
                <Heading as="h3" variant="small">{t(`process.${step}.title`)}</Heading>
                <Paragraph variant="reading" tone="secondary" className="mt-1">{t(`process.${step}.body`)}</Paragraph>
              </li>
            ))}
          </ol>
        </section>
        <Card as="aside" variant="tinted" padding="spacious">
          <Heading as="h2" variant="card">{t("talent.title")}</Heading>
          <Paragraph variant="reading" className="my-2">{t("talent.body")}</Paragraph>
          <Link variant="inline" navigation="native" href={employerLinks.talent}>{t("talent.action")}</Link>
        </Card>
        <EmployerPrograms />
        <Card id="asesoramiento" padding="spacious" className="scroll-mt-20">
          <Heading as="h2" variant="subsection">{t("advice.title")}</Heading>
          <Paragraph variant="reading" className="my-2">{t("advice.body")}</Paragraph>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link variant="inline" navigation="native" className="break-all" href={`mailto:${employerOfficeEmail}`}>{employerOfficeEmail}</Link>
            <Link variant="inline" navigation="native" href={employerOfficePhone.href}>{employerOfficePhone.label}</Link>
          </div>
          <Link variant="secondary" navigation="native" href={employerLinks.advice} className="mt-4">{t("advice.action")}</Link>
        </Card>
      </PageContainer>
    </main>
  );
}
