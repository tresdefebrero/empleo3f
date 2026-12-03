import { arrowDown } from "@/assets/animations/svg-motion";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { getTranslations } from "next-intl/server";
import { focus } from "@/components/ui/focus.styles";
import { ArrowDown, ArrowLeft } from "@/assets/icons";
import { PageSchema, PublicBreadcrumbs } from "@/components/PublicBreadcrumbs";

import { PageContainer } from "@/components/ui/PageContainer";

import { titleFromQuery } from "@/lib/cv/cv-guidance";
import { sectionCopy, sectionMetadata } from "@/lib/seo/localized-metadata";
import { CvArtPanel } from "../CvArtPanel";
import { CvWorkbook } from "./CvWorkbook";
import { CvGuide } from "./cv-guide";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return sectionMetadata("/ayuda/cv", (await params).locale);
}

export default async function CvPage({
  searchParams,
}: {
  searchParams: Promise<{ puesto?: string | string[] }>;
}) {
  const t = await getTranslations("cv");
  const { title } = await sectionCopy("/ayuda/cv");
  const job = titleFromQuery((await searchParams).puesto);
  return (
    <main className="text-navy">
      <header id="armar-cv" className="bg-mint">
        <PageContainer className="py-4 sm:py-6">
          <PublicBreadcrumbs
            items={[
              { name: t("help"), path: "/ayuda" },
              { name: title, path: "/ayuda/cv" },
            ]}
          />
          <PageSchema path="/ayuda/cv" name={title} />
          <div className="mt-2 grid overflow-hidden rounded-2xl bg-navy text-white sm:grid-cols-[minmax(0,1fr)_minmax(12rem,34%)]">
            <div className="px-5 py-6 sm:p-8 lg:p-10">
              <Heading
                as="h1"
                className="text-4xl font-semibold tracking-tight sm:text-5xl"
              >
                {title}
              </Heading>
              <Paragraph className="my-4 max-w-prose text-lg leading-relaxed">
                {t("intro")}
              </Paragraph>
              <Link
                navigation="native"
                href="#generador-cv"
                className={
                  "group inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 py-2 font-semibold text-navy hover:bg-mint " +
                  focus
                }
              >
                {t("generate")}{" "}
                <ArrowDown size={16} aria-hidden className={arrowDown} />
              </Link>
            </div>
            <CvArtPanel className="order-first h-24 bg-amber-100 sm:order-last sm:h-auto" />
          </div>
        </PageContainer>
      </header>
      <PageContainer className="py-8 sm:py-12">
        <CvWorkbook />
        <CvGuide key={job} initialJob={job} />
        <Link
          variant="inline"
          className="mt-8 inline-flex min-h-11 items-center gap-2"
          href="/ayuda"
        >
          <ArrowLeft size={16} aria-hidden />
          {t("back")}
        </Link>
      </PageContainer>
    </main>
  );
}
