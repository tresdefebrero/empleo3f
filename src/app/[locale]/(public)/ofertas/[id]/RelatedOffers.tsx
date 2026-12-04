import type { Job } from "@/types/offers/offer";
import { DirectoryJobCard } from "@/components/offers/DirectoryJobCard";
import { PageContainer } from "@/components/ui/PageContainer";
import { publicOfferCatalog } from "@/services/offers/public-queries";
import { relatedOffers } from "@/services/offers/related-offers";
import { RelatedCarousel } from "./RelatedCarousel";

export async function RelatedOffers({ job }: { job: Job }) {
  const { open } = await publicOfferCatalog();
  const matches = relatedOffers(job, open);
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
              <DirectoryJobCard list={false} job={candidate} />
            </li>
          ))}
        </RelatedCarousel>
      </PageContainer>
    </section>
  );
}
