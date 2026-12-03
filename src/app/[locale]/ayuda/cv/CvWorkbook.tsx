import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { Download } from "lucide-react";
import { cvExamples } from "@/lib/cv-examples";
import { focus } from "@/components/municipal-styles";

import { HelpArt } from "../HelpArt";

const sections = ["search", "offer", "skill", "cv"] as const;

const previewColors = [
  "bg-rose-100",
  "bg-amber-100",
  "bg-sky-100",
  "bg-emerald-100",
];

export async function CvWorkbook() {
  const t = await getTranslations("cvWorkbook");
  return (
    <div className="mb-12 grid items-start gap-9 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12">
      <section
        id="contenido-cv"
        aria-labelledby="contenido-cv-title"
        className="scroll-mt-6"
      >
        <h2
          id="contenido-cv-title"
          className="text-3xl font-semibold tracking-tight"
        >
          {t("heading")}
        </h2>
        <p className="mt-3 leading-relaxed">{t("intro")}</p>
        <ol className="mt-4 divide-y divide-line">
          {sections.map((art, i) => (
            <li
              key={art}
              className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-3 py-5 sm:grid-cols-[3.5rem_minmax(0,1fr)]"
            >
              <HelpArt kind={art} className="mt-1 w-full" />
              <div>
                <h3 className="flex items-baseline gap-3 text-lg font-bold">
                  <span aria-hidden className="text-blue">
                    {i + 1}.
                  </span>
                  {t(`sections.${art}.title`)}
                </h3>
                <p className="mt-2 leading-relaxed text-slate-700">
                  {t(`sections.${art}.text`)}
                </p>
                <p className="mt-2 border-l-[3px] border-aqua pl-3 text-sm leading-relaxed text-slate-700">
                  {t(`sections.${art}.example`)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section
        aria-labelledby="cv-ejemplos"
        className="min-w-0 bg-mint p-4 sm:p-6"
      >
        <h2 id="cv-ejemplos" className="text-2xl font-semibold tracking-tight">
          {t("examples")}
        </h2>
        <p className="mt-2 text-sm leading-relaxed">{t("examplesHint")}</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {cvExamples.map(({ name, role, summary, href }, index) => (
            <a
              href={href}
              download
              key={href}
              aria-label={t("downloadExample", { name, role })}
              className={`group flex min-w-0 flex-col overflow-hidden border border-line bg-white shadow-sm hover:shadow-md motion-safe:transition-[box-shadow,transform] motion-safe:duration-300 motion-safe:hover:-translate-y-1 motion-safe:focus-visible:-translate-y-1 ${focus}`}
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
                <h3 className="mt-1 text-lg font-bold leading-tight">{role}</h3>
                <p className="mt-2 mb-4 text-sm leading-relaxed text-slate-700">
                  {summary}
                </p>
                <span className="mt-auto inline-flex items-center gap-2 text-sm font-bold text-navy group-hover:underline">
                  <Download size={16} aria-hidden />
                  {t("download")}
                </span>
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
