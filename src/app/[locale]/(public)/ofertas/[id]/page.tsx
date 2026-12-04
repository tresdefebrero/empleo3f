import { offersHref } from "@/constants/home-sections";
import { StatusLabel } from "@/components/ui/Label";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { getTranslations } from "next-intl/server";
import { directoryFacts } from "@/lib/offers/directory-facts";
import { PublicBreadcrumbs, offersBreadcrumb } from "@/components/site/PublicBreadcrumbs";
import { JobSchema } from "@/components/seo/StructuredData";
import { pageMetadata } from "@/lib/seo/localized-metadata";

import { notFound } from "next/navigation";
import { ArrowLeft, Check, CircleCheck, MapPin, Search } from "@/assets/icons";
import { publicOfferDetails } from "@/lib/offers/public-offers";
import { listingCopy } from "@/lib/offers/listing-copy";
import { ListingTools } from "./listing-tools";
import { PageContainer } from "@/components/ui/PageContainer";
import { SectionIndex } from "./SectionIndex";
import { CompactOfferHeader } from "./CompactOfferHeader";
import { ApplyCallout } from "./ApplyCallout";
import { RelatedOffers } from "./RelatedOffers";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string; locale: string }>;
}) {
  const { id, locale } = await params;
  const data = await publicOfferDetails(id);
  if (!data) notFound();
  const { job } = data;
  const text = job.description.replace(/\s+/g, " ").trim();
  const description =
    text.length > 170 ? text.slice(0, 167).replace(/\s+\S*$/, "") + "…" : text;
  return pageMetadata(
    "/ofertas/" + encodeURIComponent(id),
    job.title,
    description || job.title,
    { locale, indexable: job.status === "open", revision: data.revision },
  );
}

export default async function JobPage({
  params,
}: {
  params: Promise<{ id: string; locale: string }>;
}) {
  const { id, locale } = await params;
  if (locale !== "es") notFound();
  const offersCrumb = await offersBreadcrumb();
  const data = await publicOfferDetails(id);
  if (!data) notFound();
  const { job } = data;
  const t = await getTranslations("offer");
  const { intro, sections } = listingCopy(job.description);
  const status =
    job.status === "open"
      ? t("open")
      : job.status === "closed"
        ? t("closed")
        : t("unverified");
  const place = directoryFacts(job).location;
  const publicText = [
    job.title,
    status,
    t("reference", { id: job.id }),
    place,
    job.description,
  ]
    .filter(Boolean)
    .join("\n\n");
  return (
    <main className="min-h-[70vh] bg-white text-navy [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-4 [&_:focus-visible]:outline-cyan-700">
      <CompactOfferHeader id={job.id} title={job.title} status={job.status} />
      <header
        id="cabecera-oferta"
        className="bg-[#b6e9df] pt-7 pb-9 lg:pt-10 lg:pb-12 print:bg-white print:py-0"
      >
        <PageContainer className="print:w-full">
          <PublicBreadcrumbs
            schema={job.status === "open"}
            items={[
              offersCrumb,
              {
                name: job.title,
                path: "/ofertas/" + encodeURIComponent(job.id),
              },
            ]}
          />
          <JobSchema job={job} location={place} />
          <div className="grid items-start gap-5 pt-6 md:grid-cols-[minmax(0,1fr)_auto] lg:gap-14 print:block">
            <div>
              <Heading
                as="h1"
                variant="display"
                weight="light"
                className="m-0 print:text-3xl"
              >
                {job.title}
              </Heading>
              {intro && (
                <Paragraph variant="lead" className="mt-4 max-w-[75ch] print:text-[10pt]">
                  {intro}
                </Paragraph>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                <StatusLabel variant="outline">{status}</StatusLabel>
                <StatusLabel variant="outline">
                  {t("referenceShort", { id: job.id })}
                </StatusLabel>
                {place && (
                  <StatusLabel variant="outline">
                    <MapPin size={13} />
                    {place}
                  </StatusLabel>
                )}
              </div>
            </div>
            <ListingTools
              id={job.id}
              title={job.title}
              publicText={publicText}
            />
          </div>
        </PageContainer>
      </header>
      <nav
        aria-label={t("navigation")}
        className="border-b border-slate-200 bg-slate-50 print:hidden"
      >
        <PageContainer className="print:w-full flex min-h-12 items-center gap-3 text-xs sm:gap-5 sm:text-sm [&_a]:inline-flex [&_a]:items-center [&_a]:gap-2 [&_a:hover]:underline">
          <Link href={offersHref}>
            <ArrowLeft size={17} />
            {t("back")}
          </Link>
          <span className="border-l border-slate-300 pl-3 sm:pl-5">
            {t("detail")}
          </span>
          <Link className="ml-auto" href="/#jobdir-search">
            <Search size={16} />
            {t("searchAgain")}
          </Link>
        </PageContainer>
      </nav>
      <PageContainer className="print:w-full grid gap-6 py-8 md:grid-cols-[minmax(0,1fr)_14rem] lg:grid-cols-[minmax(8rem,.75fr)_minmax(0,2.7fr)_minmax(12rem,1.05fr)] lg:gap-9 lg:py-14 print:block print:py-2">
        <SectionIndex
          sections={[
            ...sections.map(({ id, title }) => ({ id, title })),
            { id: "convocatoria", title: t("call") },
          ]}
        />
        <article
          id="detalle-oferta"
          className="order-3 min-w-0 md:order-none md:col-start-1 lg:col-start-2 [&_section]:mb-7 [&_section]:scroll-mt-[4.5rem] [&_h2]:mb-3 [&_h2]:flex [&_h2]:items-center [&_h2]:gap-2 [&_svg]:shrink-0 [&_svg]:text-teal-700 [&_p]:my-2 print:[&_h2]:break-after-avoid print:[&_p]:text-[10pt]"
        >
          {sections.map((section) => (
            <section key={section.id} id={section.id}>
              <Heading as="h2" variant="card">
                <CircleCheck size={23} aria-hidden />
                {section.title}
              </Heading>
              {section.lines.map((line, i) =>
                line.bullet ? (
                  <Paragraph
                    key={i}
                    variant="reading"
                    tone="secondary"
                    className="flex items-baseline gap-2 [&_svg]:translate-y-0.5"
                  >
                    <Check size={16} aria-hidden />
                    {line.text}
                  </Paragraph>
                ) : (
                  <Paragraph key={i} variant="reading" tone="secondary">
                    {line.text}
                  </Paragraph>
                ),
              )}
            </section>
          ))}
          <section id="convocatoria">
            <Heading as="h2" variant="card">
              <CircleCheck size={23} aria-hidden />
              {t("call")}
            </Heading>
            <Paragraph variant="reading" tone="secondary">{status}.</Paragraph>
            {job.status === "closed" && (
              <Paragraph variant="reading" tone="secondary">{t("ended")}</Paragraph>
            )}
          </section>
        </article>
        <ApplyCallout id={id} title={job.title} status={job.status} />
      </PageContainer>
      <RelatedOffers job={job} />
    </main>
  );
}
