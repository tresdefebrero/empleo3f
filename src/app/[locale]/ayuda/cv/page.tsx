import { ArrowDown, ArrowLeft } from "lucide-react";
import { PageSchema, PublicBreadcrumbs } from "@/components/PublicBreadcrumbs";
import { focus, link } from "@/components/municipal-styles";
import { pageWidth } from "@/components/ui/layout";
import { Link } from "@/i18n/navigation";
import { titleFromQuery } from "@/lib/cv-guidance";
import { sectionMetadata } from "@/lib/seo";
import { HelpArt } from "../HelpArt";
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
        <div className={pageWidth + " py-4 sm:py-6"}>
          <PublicBreadcrumbs
            items={[
              { name: "Centro de ayuda", path: "/ayuda" },
              { name: title, path: "/ayuda/cv" },
            ]}
          />
          <PageSchema path="/ayuda/cv" name={title} />
          <div className="grid items-center gap-7 py-5 sm:grid-cols-[minmax(0,1fr)_12rem] sm:py-9 lg:grid-cols-[minmax(0,1fr)_17rem]">
            <div>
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
                  "inline-flex min-h-11 items-center gap-2 font-semibold text-navy underline underline-offset-4 " +
                  focus
                }
              >
                Armar mi CV con ayuda de IA{" "}
                <ArrowDown size={16} aria-hidden />
              </a>
            </div>
            <div
              aria-hidden="true"
              className="hidden justify-center sm:flex [&>svg]:max-h-40 [&>svg]:w-full"
            >
              <HelpArt kind="cv" />
            </div>
          </div>
        </div>
      </header>
      <div className={pageWidth + " py-8 sm:py-12"}>
        <CvWorkbook />
        <CvGuide key={job} initialJob={job} />
        <Link
          className={link + " mt-8 inline-flex min-h-11 items-center gap-2"}
          href="/ayuda"
        >
          <ArrowLeft size={16} aria-hidden />
          Volver al centro de ayuda
        </Link>
      </div>
    </main>
  );
}
