import { publicOfferPath } from "@/lib/offers/public-paths";
import { absolute } from "@/lib/seo/seo";
import type { Job } from "@/types/offers/offer";
import type { StructuredData } from "@/types/seo/breadcrumbs";
import { getTranslations } from "next-intl/server";

export function JsonLd({ data }: { data: StructuredData }) {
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
  type?: "WebPage" | "FAQPage";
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
  const url = absolute(publicOfferPath(job));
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
