import { PublicBreadcrumbs, PageSchema } from "@/components/PublicBreadcrumbs";
import { sectionMetadata } from "@/lib/seo";
import { PageContainer } from "@/components/ui/PageContainer";
import Subscribe from "@/components/Subscribe";
export const metadata = sectionMetadata("/alertas");
export default function Page() {
  return (
    <PageContainer as="main" className="min-h-[65vh] py-6 sm:py-10">
      <PublicBreadcrumbs
        items={[{ name: "Alertas de empleo", path: "/alertas" }]}
      />
      <PageSchema path="/alertas" name="Alertas de empleo" />
      <Subscribe />
    </PageContainer>
  );
}
