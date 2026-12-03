import { PageContainer } from "@/components/ui/PageContainer";
import {
  PublicBreadcrumbs,
  PageSchema,
  offersCrumb,
} from "@/components/PublicBreadcrumbs";
import { sectionMetadata } from "@/lib/seo";
import { JobDirectory } from "@/components/JobDirectory";
export const metadata = sectionMetadata("/ofertas");
export const dynamic = "force-dynamic";
export default function Page() {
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
      <h1 className="sr-only">Ofertas de empleo</h1>
      <JobDirectory />
    </main>
  );
}
