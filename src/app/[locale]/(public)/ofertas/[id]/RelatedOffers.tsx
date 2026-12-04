import type { Job } from "@/types/offers/offer";
import { entrance } from "@/assets/animations/entrance";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { DirectoryJobCard } from "@/components/offers/DirectoryJobCard";
import { PageContainer } from "@/components/ui/PageContainer";
import { publicOfferCatalog } from "@/services/offers/public-queries";
import { relatedOffers } from "@/services/offers/related-offers";
import { RelatedCarousel } from "./RelatedCarousel";

const sectionClass = "bg-paper py-8 sm:py-12 print:hidden";

export function RelatedOffersLoading({ title, message }: { title: string; message: string }) {
  return (
    <section className={sectionClass} aria-busy="true" aria-labelledby="related-offers-heading">
      <PageContainer>
        <Heading as="h2" id="related-offers-heading" variant="subsection" tone="brand" className="mb-4">
          {title}
        </Heading>
        <Paragraph role="status" className="sr-only">{message}</Paragraph>
        <div aria-hidden="true" className="grid gap-4 motion-safe:animate-pulse sm:grid-cols-2 lg:grid-cols-3">
          {["", "hidden sm:block", "hidden lg:block"].map((visibility) => (
            <Card key={visibility} className={"min-h-40 space-y-3 p-4 " + visibility}>
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-6 w-4/5" />
              <Skeleton className="h-4 w-3/4" />
            </Card>
          ))}
        </div>
      </PageContainer>
    </section>
  );
}

export async function RelatedOffers({ job }: { job: Job }) {
  const { open } = await publicOfferCatalog();
  const matches = relatedOffers(job, open);
  if (!matches.length) return null;
  return (
    <section
      className={sectionClass + " " + entrance}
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
