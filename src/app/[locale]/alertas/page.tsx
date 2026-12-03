import { PublicBreadcrumbs, PageSchema } from "@/components/PublicBreadcrumbs";
import { sectionMetadata } from "@/lib/seo";
import { pageWidth } from "@/components/ui/layout";
import Subscribe from "@/components/Subscribe";
export const metadata = sectionMetadata("/alertas");
export default function Page() {
  return (
    <main className={pageWidth + " min-h-[65vh] py-6 sm:py-10"}>
      <PublicBreadcrumbs
        items={[{ name: "Alertas de empleo", path: "/alertas" }]}
      />
      <PageSchema path="/alertas" name="Alertas de empleo" />
      <Subscribe />
    </main>
  );
}
