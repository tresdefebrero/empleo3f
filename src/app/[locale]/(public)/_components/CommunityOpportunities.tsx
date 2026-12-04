import { Disclosure } from "@/components/ui/Disclosure";
import { arrowForward } from "@/assets/animations/svg-motion";
import { Link } from "@/components/ui/Link";
import { Card } from "@/components/ui/Card";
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
            <Card as="article" variant="accent" key={type} className={stripe}>
              <span
                className={
                  background +
                  " mb-5 inline-flex size-12 items-center justify-center rounded-full"
                }
              >
                <Icon size={23} aria-hidden />
              </span>
              <Heading as="h2" variant="subsection" weight="bold" className="max-w-[24ch] text-balance">
                {t(`${type}.title`)}
              </Heading>
              <Paragraph variant="reading" tone="ink" className="mt-3 mb-6 max-w-[50ch]">{t(`${type}.body`)}</Paragraph>
              <Link
                href={`/propuestas/${type}`}
                variant="pill"
                className="group mt-auto"
              >
                {t(`${type}.action`)}{" "}
                <ArrowRight size={16} aria-hidden className={arrowForward} />
              </Link>
              {type === "empleo" && (
                <Link href="/empleadores#programas" variant="inline" className="mt-2 w-fit">
                  {t("empleo.programs")}
                </Link>
              )}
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
              <Disclosure
                key={key}
                variant="community"
                summary={
                  <>
                    {t(`faq.${key}.question`)}{" "}
                    <ChevronDown
                      size={19}
                      aria-hidden
                      className="shrink-0 group-open:rotate-180"
                    />
                  </>
                }
              >
                <Paragraph variant="reading" tone="ink" className="max-w-prose pb-5 pr-7">
                  {t(`faq.${key}.answer`)}
                </Paragraph>
              </Disclosure>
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
