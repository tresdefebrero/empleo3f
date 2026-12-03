import { arrowDown } from "@/assets/animations/svg-motion";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { getTranslations } from "next-intl/server";
import { ArrowDown, ArrowLeft } from "@/assets/icons";
import { PublicBreadcrumbs } from "@/components/site/PublicBreadcrumbs";
import { PageSchema } from "@/components/seo/StructuredData";

import { PageContainer } from "@/components/ui/PageContainer";

import { Suspense } from "react";
import { sectionCopy, sectionMetadata } from "@/lib/seo/localized-metadata";
import { CvArtPanel } from "../CvArtPanel";
import { CvWorkbook } from "./CvWorkbook";
import { CvGuide } from "./cv-guide";
import { CvGuideFromQuery } from "./CvGuideFromQuery";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return sectionMetadata("/ayuda/cv", (await params).locale);
}

export default async function CvPage() {
  const t = await getTranslations("cv");
  const { title } = await sectionCopy("/ayuda/cv");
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
                variant="whitePill"
                className="group gap-2"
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
        <Suspense fallback={<CvGuide initialJob="" />}>
          <CvGuideFromQuery />
        </Suspense>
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
