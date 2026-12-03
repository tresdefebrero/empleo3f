import { Heading } from "@/components/ui/Typography";
import { PageContainer } from "@/components/ui/PageContainer";
import {
  PublicBreadcrumbs,
  PageSchema,
  offersBreadcrumb,
} from "@/components/PublicBreadcrumbs";
import { sectionMetadata } from "@/lib/seo/localized-metadata";
import { JobDirectory } from "@/components/JobDirectory";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return sectionMetadata("/ofertas", (await params).locale);
}
export const dynamic = "force-dynamic";
export default async function Page() {
  const offersCrumb = await offersBreadcrumb();
  return (
    <main>
      <PageContainer>
        <PublicBreadcrumbs items={[offersCrumb]} />
      </PageContainer>
      <PageSchema
        path={offersCrumb.path}
        name={offersCrumb.name}
        type="CollectionPage"
      />
      <Heading as="h1" className="sr-only">
        {offersCrumb.name}
      </Heading>
      <JobDirectory />
    </main>
  );
}
