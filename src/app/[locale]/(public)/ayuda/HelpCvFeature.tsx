import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { getTranslations } from "next-intl/server";
import { ArrowRight } from "@/assets/icons";

import { CvArtPanel } from "./CvArtPanel";

export async function HelpCvFeature() {
  const t = await getTranslations("cv");
  const page = await getTranslations("seo.sections.cv");
  return (
    <section
      id="armar-cv"
      aria-labelledby="cv-destacado"
      className="relative isolate grid scroll-mt-6 overflow-hidden rounded-2xl bg-navy text-white sm:grid-cols-[minmax(0,1.6fr)_minmax(10rem,1fr)]"
    >
      <div className="relative z-10 p-6 sm:p-9 lg:p-12">
        <Heading as="h2" id="cv-destacado" variant="section">
          {page("title")}
        </Heading>
        <Paragraph variant="reading" className="my-4 max-w-lg">
          {t("featuredIntro")}
        </Paragraph>
        <Link variant="whitePill" className="gap-3" href="/ayuda/cv">
          {t("featuredLink")} <ArrowRight aria-hidden size={18} />
        </Link>
      </div>
      <CvArtPanel className="order-first h-24 bg-mint sm:order-last sm:h-auto" />
    </section>
  );
}
