import { PublicBreadcrumbs, PageSchema } from "@/components/PublicBreadcrumbs";
import { sectionCopy, sectionMetadata } from "@/lib/seo/localized-metadata";
import { PageContainer } from "@/components/ui/PageContainer";
import Assistant from "@/components/assistant/Assistant";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return sectionMetadata("/asistente", (await params).locale);
}
export default async function Page() {
  const { title } = await sectionCopy("/asistente");
  return (
    <PageContainer as="main" className="min-h-[65vh] py-6 sm:py-10">
      <PublicBreadcrumbs items={[{ name: title, path: "/asistente" }]} />
      <PageSchema path="/asistente" name={title} />
      <Assistant />
    </PageContainer>
  );
}
