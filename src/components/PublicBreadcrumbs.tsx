import { Link } from "@/components/ui/Link";

import { getTranslations } from "next-intl/server";
import { sectionCopy } from "@/lib/seo/localized-metadata";
import { ChevronRight } from "@/assets/icons";
import { absolute } from "@/lib/seo/seo";
import type { Job } from "@/lib/offers/job-model";

type Crumb = { name: string; path: string };
type Schema = Record<string, unknown>;
export async function offersBreadcrumb(): Promise<Crumb> {
  const { title } = await sectionCopy("/ofertas");
  return { name: title, path: "/ofertas" };
}

export async function PublicBreadcrumbs({
  items = [],
  schema = true,
}: {
  items?: Crumb[];
  schema?: boolean;
}) {
  const nav = await getTranslations("nav");
  const t = await getTranslations("breadcrumbs");
  const crumbs = [{ name: nav("home"), path: "/" }, ...items];
  return (
    <>
      {schema && items.length > 0 && (
        <JsonLd
          data={{
            "@type": "BreadcrumbList",
            itemListElement: crumbs.map((crumb, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: crumb.name,
              item: absolute(crumb.path),
            })),
          }}
        />
      )}
      <nav
        aria-label={t("label")}
        className="py-2 text-sm leading-6 text-navy print:hidden"
      >
        <ol className="flex flex-wrap items-baseline gap-x-2">
          {crumbs.map((crumb, i) => (
            <li
              key={crumb.path}
              className="inline-flex min-w-0 items-baseline gap-2"
            >
              {i > 0 && (
                <ChevronRight
                  aria-hidden
                  size={13}
                  className="shrink-0 self-center text-slate-500"
                />
              )}
              {i === crumbs.length - 1 ? (
                <span aria-current="page" className="break-words">
                  {crumb.name}
                </span>
              ) : (
                <Link
                  href={crumb.path}
                  className="underline underline-offset-2 hover:text-blue"
                >
                  {crumb.name}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}

export function JsonLd({ data }: { data: Schema }) {
  const json = JSON.stringify({
    "@context": "https://schema.org",
    ...data,
  }).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}

export async function PageSchema({
  path,
  name,
  type = "WebPage",
  questions,
}: {
  path: string;
  name: string;
  type?: "WebPage" | "CollectionPage" | "FAQPage";
  questions?: [string, string][];
}) {
  const t = await getTranslations("seo");
  const website = { "@id": absolute("/") + "#website" };
  return (
    <JsonLd
      data={{
        "@graph": [
          ...(path === "/"
            ? [
                {
                  "@type": "WebSite",
                  ...website,
                  url: absolute("/"),
                  name: t("siteName"),
                  inLanguage: t("languageTag"),
                },
              ]
            : []),
          {
            "@type": type,
            "@id": absolute(path) + "#webpage",
            url: absolute(path),
            name,
            inLanguage: t("languageTag"),
            isPartOf: website,
            ...(questions
              ? {
                  mainEntity: questions.map(([name, text]) => ({
                    "@type": "Question",
                    name,
                    acceptedAnswer: { "@type": "Answer", text },
                  })),
                }
              : {}),
          },
        ],
      }}
    />
  );
}

export function JobSchema({ job, location }: { job: Job; location: string }) {
  if (job.status !== "open") return null;
  const url = absolute("/ofertas/" + encodeURIComponent(job.id));
  return (
    <JsonLd
      data={{
        "@type": "JobPosting",
        "@id": url + "#puesto",
        url,
        identifier: job.id,
        title: job.title,
        description: job.description,
        ...(location
          ? { jobLocation: { "@type": "Place", name: location } }
          : {}),
      }}
    />
  );
}
