import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { focus } from "@/components/municipal-styles";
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
        <h2
          id="cv-destacado"
          className="text-3xl font-semibold tracking-tight sm:text-4xl"
        >
          {page("title")}
        </h2>
        <p className="my-4 max-w-lg leading-relaxed">{t("featuredIntro")}</p>
        <Link
          className={
            "inline-flex min-h-11 items-center gap-3 rounded-full bg-white px-5 py-2 font-semibold text-navy hover:bg-mint " +
            focus
          }
          href="/ayuda/cv"
        >
          {t("featuredLink")} <ArrowRight aria-hidden size={18} />
        </Link>
      </div>
      <CvArtPanel className="order-first h-24 bg-mint sm:order-last sm:h-auto" />
    </section>
  );
}
