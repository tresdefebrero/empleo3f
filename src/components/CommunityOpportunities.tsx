import { arrowForward } from "@/assets/animations/svg-motion";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import {
  ArrowRight,
  BriefcaseBusiness,
  ChevronDown,
  HandHelping,
} from "@/assets/icons";
import { getTranslations } from "next-intl/server";

import { PageContainer } from "@/components/ui/PageContainer";

const opportunities = [
  {
    type: "empleo",
    icon: BriefcaseBusiness,
    stripe: "border-t-aqua",
    background: "bg-mint",
  },
  {
    type: "habilidad",
    icon: HandHelping,
    stripe: "border-t-gold",
    background: "bg-amber-50",
  },
] as const;

export async function CommunityOpportunities() {
  const t = await getTranslations("community");
  return (
    <>
      <section aria-label={t("section")} className="bg-paper py-10 sm:py-14">
        <PageContainer className="grid gap-5 md:grid-cols-2">
          {opportunities.map(({ type, icon: Icon, stripe, background }) => (
            <article
              key={type}
              className={
                stripe +
                " flex flex-col items-start border-t-4 bg-white p-6 text-navy shadow-sm sm:p-9"
              }
            >
              <span
                className={
                  background +
                  " mb-5 inline-flex size-12 items-center justify-center rounded-full"
                }
              >
                <Icon size={23} aria-hidden />
              </span>
              <Heading as="h2" className="max-w-[24ch] text-balance text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
                {t(`${type}.title`)}
              </Heading>
              <Paragraph className="mt-3 mb-6 max-w-[50ch] text-sm leading-relaxed text-ink sm:text-base">
                {t(`${type}.body`)}
              </Paragraph>
              <Link
                href={`/propuestas/${type}`}
                className="group mt-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-navy px-5 py-2 text-sm font-bold text-white hover:bg-blue"
              >
                {t(`${type}.action`)}{" "}
                <ArrowRight
                  size={16}
                  aria-hidden
                  className={arrowForward}
                />
              </Link>
            </article>
          ))}
        </PageContainer>
      </section>
      <section
        aria-labelledby="preguntas-frecuentes"
        className="bg-white py-10 text-navy sm:py-14"
      >
        <PageContainer
          className="grid gap-6 lg:grid-cols-[1fr_2fr] lg:gap-12"
        >
          <Heading as="h2"
            id="preguntas-frecuentes"
            variant="section"
          >
            {t("faq.title")}
          </Heading>
          <div className="border-t border-line">
            {(["apply", "cv", "alerts", "propose"] as const).map((key) => (
              <details key={key} className="group border-b border-line">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-semibold hover:text-blue [&::-webkit-details-marker]:hidden">
                  {t(`faq.${key}.question`)}{" "}
                  <ChevronDown
                    size={19}
                    aria-hidden
                    className="shrink-0 group-open:rotate-180"
                  />
                </summary>
                <Paragraph className="max-w-prose pb-5 pr-7 text-sm leading-relaxed text-ink sm:text-base">
                  {t(`faq.${key}.answer`)}
                </Paragraph>
              </details>
            ))}
            <Link href="/ayuda" className="mt-5 inline-flex items-center gap-2 font-semibold underline">
              {t("helpLink")} <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
        </PageContainer>
      </section>
    </>
  );
}
