import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { absolute } from "@/lib/seo";
import type { Job } from "@/lib/job-model";

type Crumb = { name: string; path: string };
type Schema = Record<string, unknown>;
const home: Crumb = { name: "Inicio", path: "/" };
export const offersCrumb: Crumb = {
  name: "Ofertas de empleo",
  path: "/ofertas",
};

export function PublicBreadcrumbs({
  items = [],
  schema = true,
}: {
  items?: Crumb[];
  schema?: boolean;
}) {
  const crumbs = [home, ...items];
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
        aria-label="Ruta de navegación"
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

export function PageSchema({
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
                  name: "Empleo 3F",
                  inLanguage: "es-AR",
                },
              ]
            : []),
          {
            "@type": type,
            "@id": absolute(path) + "#webpage",
            url: absolute(path),
            name,
            inLanguage: "es-AR",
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
