import type { ProposalRouteParams as Params } from "@/types/proposals/forms";
import { Card } from "@/components/ui/Card";
import { skillReviewChecks } from "@/constants/proposals/presentation";

import { Heading, Paragraph } from "@/components/ui/Typography";
import { getTranslations } from "next-intl/server";
import { PublicBreadcrumbs } from "@/components/site/PublicBreadcrumbs";
import { PageSchema } from "@/components/seo/StructuredData";
import { sectionCopy, sectionMetadata } from "@/lib/seo/localized-metadata";
import { notFound } from "next/navigation";
import { Lightbulb } from "@/assets/icons";
import { PageContainer } from "@/components/ui/PageContainer";
import { ProposalForm } from "./proposal-form";

function getType(type: string) {
  if (type === "empleo" || type === "habilidad") return type;
  notFound();
}
export function generateStaticParams() {
  return [{ type: "empleo" }, { type: "habilidad" }];
}

export async function generateMetadata({ params }: { params: Params }) {
  const { locale, type: requested } = await params;
  return sectionMetadata(`/propuestas/${getType(requested)}`, locale);
}
export default async function ProposalPage({ params }: { params: Params }) {
  const { type: requested, locale } = await params;
  if (locale !== "es") notFound();
  const type = getType(requested);
  const [{ title }, t] = await Promise.all([
    sectionCopy(`/propuestas/${type}`, locale),
    getTranslations({ locale, namespace: "proposalPage" }),
  ]);
  const intro = t(type === "empleo" ? "employmentIntro" : "skillsIntro");
  return (
    <main className="min-h-[70vh] bg-paper pb-12 text-ink">
      <header className="bg-mint py-7 text-navy sm:py-10">
        <PageContainer>
          <PublicBreadcrumbs
            items={[{ name: title, path: "/propuestas/" + type }]}
          />
          <PageSchema path={"/propuestas/" + type} name={title} />
          <Heading as="h1" variant="display" className="mt-5 max-w-3xl">
            {title}
          </Heading>
          <Paragraph variant="reading" className="mt-3 max-w-2xl">
            {intro}
          </Paragraph>
        </PageContainer>
      </header>
      <PageContainer className="mt-6 grid items-start gap-6 lg:mt-9 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        {type === "habilidad" && (
          <Card
            as="aside"
            padding="standard"
            className="lg:col-start-2 lg:row-start-1"
          >
            <Heading
              as="h2"
              variant="small"
              tone="brand"
              className="flex items-center gap-2"
            >
              <Lightbulb aria-hidden size={20} />
              {t("reviewTitle")}
            </Heading>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed">
              {skillReviewChecks.map((check) => (
                <li key={check}>{t(`checks.${check}`)}</li>
              ))}
            </ul>
            <Paragraph
              variant="small"
              className="mt-4 border-t border-line pt-3"
            >
              {t("review")}
            </Paragraph>
          </Card>
        )}
        <ProposalForm key={type} type={type} />
      </PageContainer>
    </main>
  );
}
