import { opportunities } from "./CommunityOpportunities.styles";

import { arrowForward } from "@/assets/animations/svg-motion";
import { Link } from "@/components/ui/Link";
import { Card } from "@/components/ui/Card";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { ArrowRight, ChevronDown } from "@/assets/icons";
import { getTranslations } from "next-intl/server";

import { PageContainer } from "@/components/ui/PageContainer";

export async function CommunityOpportunities() {
  const t = await getTranslations("community");
  return (
    <>
      <section aria-label={t("section")} className="bg-paper py-10 sm:py-14">
        <PageContainer className="grid gap-5 md:grid-cols-2">
          {opportunities.map(({ type, icon: Icon, stripe, background }) => (
            <Card as="article" variant="accent" key={type} className={stripe}>
              <span
                className={
                  background +
                  " mb-5 inline-flex size-12 items-center justify-center rounded-full"
                }
              >
                <Icon size={23} aria-hidden />
              </span>
              <Heading as="h2" variant="cardLead">
                {t(`${type}.title`)}
              </Heading>
              <Paragraph variant="cardLead">{t(`${type}.body`)}</Paragraph>
              <Link
                href={`/propuestas/${type}`}
                variant="pill"
                className="group mt-auto"
              >
                {t(`${type}.action`)}{" "}
                <ArrowRight size={16} aria-hidden className={arrowForward} />
              </Link>
            </Card>
          ))}
        </PageContainer>
      </section>
      <section
        aria-labelledby="preguntas-frecuentes"
        className="bg-white py-10 text-navy sm:py-14"
      >
        <PageContainer className="grid gap-6 lg:grid-cols-[1fr_2fr] lg:gap-12">
          <Heading as="h2" id="preguntas-frecuentes" variant="section">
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
                <Paragraph variant="reading" className="max-w-prose pb-5 pr-7">
                  {t(`faq.${key}.answer`)}
                </Paragraph>
              </details>
            ))}
            <Link
              href="/ayuda"
              className="mt-5 inline-flex items-center gap-2 font-semibold underline"
            >
              {t("helpLink")} <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
        </PageContainer>
      </section>
    </>
  );
}
