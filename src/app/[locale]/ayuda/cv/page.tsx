import { ArrowDown, ArrowLeft } from "lucide-react";
import { PageSchema, PublicBreadcrumbs } from "@/components/PublicBreadcrumbs";
import { focus, link } from "@/components/municipal-styles";
import { PageContainer } from "@/components/ui/PageContainer";
import { Link } from "@/i18n/navigation";
import { titleFromQuery } from "@/lib/cv-guidance";
import { sectionMetadata } from "@/lib/seo";
import { CvArtPanel } from "../CvArtPanel";
import { CvWorkbook } from "./CvWorkbook";
import { CvGuide } from "./cv-guide";

export const metadata = sectionMetadata("/ayuda/cv");
const title = "Cómo armar tu CV";

export default async function CvPage({
  searchParams,
}: {
  searchParams: Promise<{ puesto?: string | string[] }>;
}) {
  const job = titleFromQuery((await searchParams).puesto);
  return (
    <main className="text-navy">
      <header id="armar-cv" className="bg-mint">
        <PageContainer className="py-4 sm:py-6">
          <PublicBreadcrumbs
            items={[
              { name: "Centro de ayuda", path: "/ayuda" },
              { name: title, path: "/ayuda/cv" },
            ]}
          />
          <PageSchema path="/ayuda/cv" name={title} />
          <div className="mt-2 grid overflow-hidden rounded-2xl bg-navy text-white sm:grid-cols-[minmax(0,1fr)_minmax(12rem,34%)]">
            <div className="px-5 py-6 sm:p-8 lg:p-10">
              <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
                {title}
              </h1>
              <p className="my-4 max-w-prose text-lg leading-relaxed">
                El currículum vitae (CV) es un documento breve que resume qué
                sabés hacer, dónde aprendiste y qué experiencia tenés.
              </p>
              <a
                href="#generador-cv"
                className={
                  "group inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 py-2 font-semibold text-navy hover:bg-mint " +
                  focus
                }
              >
                Armar mi CV con ayuda de IA{" "}
                <ArrowDown size={16} aria-hidden className="motion-safe:transition-transform motion-safe:group-hover:translate-y-1" />
              </a>
            </div>
            <CvArtPanel className="order-first h-24 bg-amber-100 sm:order-last sm:h-auto" />
          </div>
        </PageContainer>
      </header>
      <PageContainer className="py-8 sm:py-12">
        <CvWorkbook />
        <CvGuide key={job} initialJob={job} />
        <Link
          className={link + " mt-8 inline-flex min-h-11 items-center gap-2"}
          href="/ayuda"
        >
          <ArrowLeft size={16} aria-hidden />
          Volver al centro de ayuda
        </Link>
      </PageContainer>
    </main>
  );
}
