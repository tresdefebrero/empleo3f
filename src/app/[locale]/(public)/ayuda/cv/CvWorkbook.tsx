import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { Download } from "@/assets/icons";
import { cvExamples } from "@/data/cv/examples";

import { HelpIllustration } from "@/assets/illustrations/HelpIllustration";

const sections = ["search", "offer", "skill", "cv"] as const;
const previewColors = [
  "bg-rose-100",
  "bg-amber-100",
  "bg-sky-100",
  "bg-emerald-100",
] as const;

export async function CvWorkbook() {
  const t = await getTranslations("cvWorkbook");
  return (
    <div className="mb-12 grid items-start gap-9 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12">
      <section
        id="contenido-cv"
        aria-labelledby="contenido-cv-title"
        className="scroll-mt-6"
      >
        <Heading
          as="h2"
          variant="section"
          id="contenido-cv-title"
        >
          {t("heading")}
        </Heading>
        <Paragraph variant="reading" className="mt-3">{t("intro")}</Paragraph>
        <ol className="mt-4 divide-y divide-line">
          {sections.map((art, i) => (
            <li
              key={art}
              className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-3 py-5 sm:grid-cols-[3.5rem_minmax(0,1fr)]"
            >
              <HelpIllustration kind={art} className="mt-1 w-full" />
              <div>
                <Heading
                  as="h3"
                  variant="small"
                  weight="bold"
                  className="flex items-baseline gap-3"
                >
                  <span aria-hidden className="text-blue">
                    {i + 1}.
                  </span>
                  {t(`sections.${art}.title`)}
                </Heading>
                <Paragraph variant="reading" tone="secondary" className="mt-2">
                  {t(`sections.${art}.text`)}
                </Paragraph>
                <Paragraph
                  variant="small"
                  tone="secondary"
                  className="mt-2 border-l-[3px] border-aqua pl-3"
                >
                  {t(`sections.${art}.example`)}
                </Paragraph>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section
        aria-labelledby="cv-ejemplos"
        className="min-w-0 bg-mint p-4 sm:p-6"
      >
        <Heading as="h2" id="cv-ejemplos" variant="subsection">
          {t("examples")}
        </Heading>
        <Paragraph variant="small" className="mt-2">
          {t("examplesHint")}
        </Paragraph>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {cvExamples.map(({ id, name, href }, index) => {
            const role = t(`profiles.${id}.role`);
            return (
              <Link
                navigation="native"
                href={href}
                download
                key={href}
                aria-label={t("downloadExample", { name, role })}
                className={`group flex min-w-0 flex-col overflow-hidden border border-line bg-white shadow-sm hover:shadow-md motion-safe:transition-[box-shadow,transform] motion-safe:duration-300 motion-safe:hover:-translate-y-1 motion-safe:focus-visible:-translate-y-1 keyboard-focus`}
              >
                <div
                  className={`h-28 overflow-hidden border-b border-line px-6 pt-3 sm:h-32 ${previewColors[index % previewColors.length]}`}
                  aria-hidden
                >
                  <Image
                    src={href.replace(/\.pdf$/, ".webp")}
                    alt=""
                    width={360}
                    height={500}
                    unoptimized
                    className="mx-auto block h-auto w-full max-w-52 origin-top shadow-sm motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <span className="text-sm font-medium text-blue">{name}</span>
                  <Heading
                    as="h3"
                    variant="small"
                    weight="bold"
                    className="mt-1"
                  >
                    {role}
                  </Heading>
                  <Paragraph variant="small" tone="secondary" className="mt-2 mb-4">
                    {t(`profiles.${id}.summary`)}
                  </Paragraph>
                  <span className="mt-auto inline-flex items-center gap-2 text-sm font-bold text-navy group-hover:underline">
                    <Download size={16} aria-hidden />
                    {t("download")}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
