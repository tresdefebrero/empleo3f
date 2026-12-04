import { alertsHref } from "@/constants/home-sections";
import { directorySearchSchema } from "@/schemas/offers/directory-search";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { PublicBreadcrumbs } from "@/components/site/PublicBreadcrumbs";
import { PageSchema } from "@/components/seo/StructuredData";
import { sectionMetadata } from "@/lib/seo/localized-metadata";
import Image from "next/image";
import { MapPin, Bell, ArrowUpRight } from "@/assets/icons";
import { getTranslations } from "next-intl/server";

import { PageContainer } from "@/components/ui/PageContainer";
import { JobDirectory } from "@/components/offers/JobDirectory";
import { CommunityOpportunities } from "./_components/CommunityOpportunities";
import Subscribe from "./_components/Subscribe";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return sectionMetadata("/", (await params).locale);
}
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = directorySearchSchema.parse(await searchParams);
  const t = await getTranslations("home");
  return (
    <main>
      <PageSchema path="/" name="Empleo 3F" />
      <PageContainer>
        <PublicBreadcrumbs />
      </PageContainer>
      <div className="bg-white text-navy">
        <PageContainer className="grid items-stretch gap-5 py-7 sm:grid-cols-[1.06fr_1fr] sm:gap-6">
          <div className="sm:py-2">
            <Paragraph
              variant="small"
              weight="semibold"
              className="mb-3 flex items-center gap-2 sm:mb-5"
            >
              <MapPin size={16} /> {t("location")}
            </Paragraph>
            <Heading
              as="h1"
              variant="display"
              className="max-w-[10em]"
            >
              {t("headline")}
            </Heading>
            <Paragraph variant="lead" className="my-3 max-w-[48ch] sm:my-4">
              {t("intro")}
            </Paragraph>
            <Link
              className="inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4"
              href={alertsHref}
            >
              <Bell size={16} /> {t("subscribe")} <ArrowUpRight size={15} />
            </Link>
          </div>
          <figure className="relative min-h-40 overflow-hidden rounded-sm bg-navy sm:min-h-56">
            <Image
              alt={t("heroAlt")}
              src="/equipo.webp"
              className="object-cover object-[center_45%]"
              fill
              sizes="(max-width: 700px) 100vw, 46vw"
              priority
            />
          </figure>
        </PageContainer>
      </div>
      <JobDirectory filters={filters} />
      <Subscribe />
      <CommunityOpportunities />
    </main>
  );
}
