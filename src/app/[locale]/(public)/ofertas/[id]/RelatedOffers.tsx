import { DirectoryJobCard } from "@/components/DirectoryJobCard";
import { sector } from "@/components/directory-sector";
import { PageContainer } from "@/components/ui/PageContainer";
import { listJobs } from "@/lib/data/db";
import { directoryFacts } from "@/lib/offers/directory-facts";
import type { Job } from "@/lib/offers/job-model";
import { relatedOffers } from "@/lib/offers/related-offers";
import { RelatedCarousel } from "./RelatedCarousel";

export function RelatedOffers({ job }: { job: Job }) {
  const matches = relatedOffers(job, listJobs("open"));
  if (!matches.length) return null;
  return (
    <section
      className="bg-paper py-8 sm:py-12 print:hidden"
      aria-labelledby="related-offers-heading"
    >
      <PageContainer>
        <RelatedCarousel>
          {matches.map((candidate) => (
            <li
              key={candidate.id}
              className="min-w-0 snap-start py-1 [&>article]:h-full"
            >
              <DirectoryJobCard
                list={false}
                sector={sector(candidate)}
                job={{
                  id: candidate.id,
                  title: candidate.title,
                  status: candidate.status,
                  ...directoryFacts(candidate),
                }}
              />
            </li>
          ))}
        </RelatedCarousel>
      </PageContainer>
    </section>
  );
}
