import { destinations } from "@/constants/ui/help";
import { whatsapp } from "@/constants/office";

import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { MessagesSquare } from "@/assets/icons";
import { PublicBreadcrumbs, PageSchema } from "@/components/PublicBreadcrumbs";
import { PageContainer } from "@/components/ui/PageContainer";
import { titleFromQuery } from "@/lib/cv/cv-guidance";
import { sectionMetadata } from "@/lib/seo/localized-metadata";

import { HelpIllustration } from "@/assets/illustrations/HelpIllustration";
import { HelpCvFeature } from "./HelpCvFeature";
import { HelpDirectory } from "./HelpDirectory";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return sectionMetadata("/ayuda", (await params).locale);
}
export default async function Help({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ puesto?: string | string[] }>;
}) {
  const job = titleFromQuery((await searchParams).puesto);
  if (job)
    redirect({
      href: "/ayuda/cv?puesto=" + encodeURIComponent(job),
      locale: (await params).locale,
    });
  const t = await getTranslations("help");
  const existing = await getTranslations("community");
  const modules: { title: string; action: string; steps: string[] }[] =
    t.raw("modules");
  const questions: [string, string][] = Object.values(existing.raw("faq"))
    .filter(
      (entry): entry is { question: string; answer: string } =>
        !!entry &&
        typeof entry === "object" &&
        "question" in entry &&
        "answer" in entry,
    )
    .map((entry) => [entry.question, entry.answer]);
  const faqs = [...questions, ...(t.raw("additional") as [string, string][])];
  return (
    <main className="bg-paper text-navy">
      <PageSchema
        path="/ayuda"
        name={t("title")}
        type="FAQPage"
        questions={faqs}
      />
      <header className="bg-white">
        <PageContainer>
          <PublicBreadcrumbs
            items={[{ name: t("breadcrumb"), path: "/ayuda" }]}
          />
          <div className="flex items-center justify-between gap-4 pb-5 pt-2 sm:pb-7">
            <div>
              <Heading
                as="h1"
                className="text-[clamp(2rem,5.6vw,4.5rem)] font-light leading-none tracking-tight"
              >
                {t.rich("heading", {
                  strong: (text) => (
                    <strong className="font-extrabold">{text}</strong>
                  ),
                })}
              </Heading>
              <Paragraph className="mt-3 max-w-lg text-sm leading-relaxed text-slate-700 sm:text-base">
                {t("headingIntro")}
              </Paragraph>
            </div>
            <HelpIllustration
              kind="hero"
              className="w-24 shrink-0 sm:w-44 lg:w-60"
            />
          </div>
        </PageContainer>
      </header>
      <HelpDirectory
        guides={modules.map((guide, i) => ({
          ...guide,
          href: destinations[i],
        }))}
        questions={faqs}
        terms={t.raw("glossary")}
      />
      <PageContainer className="py-7 sm:py-12">
        <HelpCvFeature />
        <aside className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line py-6">
          <div className="flex items-center gap-3">
            <MessagesSquare aria-hidden className="size-6" />
            <Heading as="h2" className="text-lg font-semibold">
              {t("contactTitle")}
            </Heading>
          </div>
          <Link
            navigation="native"
            href={whatsapp}
            className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:text-blue"
          >
            {t("contactWhatsapp")}
          </Link>
        </aside>
      </PageContainer>
    </main>
  );
}
