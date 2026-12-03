import { PublicBreadcrumbs, PageSchema } from "@/components/PublicBreadcrumbs";
import { sectionMetadata } from "@/lib/seo";
import { PageContainer } from "@/components/ui/PageContainer";
import Assistant from "@/components/Assistant";
export const metadata = sectionMetadata("/asistente");
export default function Page() {
  return (
    <PageContainer as="main" className="min-h-[65vh] py-6 sm:py-10">
      <PublicBreadcrumbs
        items={[{ name: "Asistente de empleo", path: "/asistente" }]}
      />
      <PageSchema path="/asistente" name="Asistente de empleo" />
      <Assistant />
    </PageContainer>
  );
}
