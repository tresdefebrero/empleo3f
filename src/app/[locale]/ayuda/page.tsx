import { CvGuide } from "./cv-guide";
import { titleFromQuery } from "@/lib/cv-guidance";
import { PublicBreadcrumbs, PageSchema } from "@/components/PublicBreadcrumbs";
import { sectionMetadata } from "@/lib/seo";
import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { pageWidth } from "@/components/ui/layout";
import { link } from "@/components/municipal-styles";
import { whatsapp } from "@/services/questions";

const destinations = [
  "/ofertas",
  "/ofertas",
  "/alertas",
  "/propuestas/empleo",
  "/propuestas/habilidad",
  "/asistente",
];
const sections = [
  ["guias", "guides"],
  ["preguntas", "faq"],
  ["glosario", "terms"],
] as const;
const heading = "mb-5 text-2xl font-semibold tracking-tight sm:text-3xl";

export const metadata = sectionMetadata("/ayuda");
export default async function Help({
  searchParams,
}: {
  searchParams: Promise<{ puesto?: string | string[] }>;
}) {
  const job = titleFromQuery((await searchParams).puesto);
  const t = await getTranslations("help");
  const existing = await getTranslations("community");
  const guides: { title: string; action: string; steps: string[] }[] =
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
  const extra: [string, string][] = t.raw("additional");
  const terms: [string, string][] = t.raw("glossary");
  return (
    <main className="text-navy">
      <header className="bg-mint py-9 sm:py-14">
        <div className={pageWidth}>
          <PublicBreadcrumbs items={[{ name: t("title"), path: "/ayuda" }]} />
          <PageSchema
            path="/ayuda"
            name={t("title")}
            type="FAQPage"
            questions={[...questions, ...extra]}
          />
          <h1 className="text-4xl font-medium tracking-tight sm:text-5xl">
            {t("title")}
          </h1>
          <p className="my-4 max-w-prose">{t("intro")}</p>
          <nav
            aria-label="En esta página"
            className="flex flex-wrap gap-x-6 gap-y-2"
          >
            {sections.map(([id, key]) => (
              <a key={id} href={"#" + id} className={link}>
                {t(key)}
              </a>
            ))}
            <a href="#armar-cv" className={link}>
              Cómo armar tu CV
            </a>
          </nav>
        </div>
      </header>
      <div className={pageWidth + " space-y-12 py-10"}>
        <section id="guias">
          <h2 className={heading}>{t("guides")}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {guides.map((guide, i) => (
              <article
                key={guide.title}
                className="flex flex-col rounded-lg border border-line bg-white p-5"
              >
                <h3 className="text-xl font-semibold">{guide.title}</h3>
                <ol className="my-4 list-decimal space-y-2 pl-6 leading-relaxed marker:font-semibold">
                  {guide.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
                <Link
                  href={destinations[i]}
                  className={
                    link + " mt-auto inline-flex w-fit items-center gap-2"
                  }
                >
                  {guide.action}
                  <ArrowRight size={16} aria-hidden />
                </Link>
              </article>
            ))}
          </div>
        </section>
        <CvGuide key={job} initialJob={job} />
        <section id="preguntas" className="max-w-4xl">
          <h2 className={heading}>{t("faq")}</h2>
          {[...questions, ...extra].map(([q, a]) => (
            <details key={q} className="border-b border-line">
              <summary className="cursor-pointer py-4 font-semibold">
                {q}
              </summary>
              <p className="max-w-prose pb-4 leading-relaxed">{a}</p>
            </details>
          ))}
          <a href={whatsapp} className={link + " mt-5 inline-block"}>
            Escribir a la Oficina por WhatsApp
          </a>
        </section>
        <section id="glosario">
          <h2 className={heading}>{t("terms")}</h2>
          <dl className="grid gap-x-8 gap-y-4 md:grid-cols-2">
            {terms.map(([term, definition]) => (
              <div key={term} className="border-t border-line pt-3">
                <dt className="font-bold">{term}</dt>
                <dd className="mt-1 leading-relaxed">{definition}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </main>
  );
}
