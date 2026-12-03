import { PublicBreadcrumbs, PageSchema } from "@/components/PublicBreadcrumbs";
import { sectionCopy, sectionMetadata } from "@/lib/seo/localized-metadata";
import { PageContainer } from "@/components/ui/PageContainer";
import Subscribe from "@/components/Subscribe";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return sectionMetadata("/alertas", (await params).locale);
}
export default async function Page() {
  const { title } = await sectionCopy("/alertas");
  return (
    <PageContainer as="main" className="min-h-[65vh] py-6 sm:py-10">
      <PublicBreadcrumbs items={[{ name: title, path: "/alertas" }]} />
      <PageSchema path="/alertas" name={title} />
      <Subscribe />
    </PageContainer>
  );
}
