import { PublicBreadcrumbs, PageSchema } from "@/components/PublicBreadcrumbs";
import { sectionMetadata } from "@/lib/seo";
import { pageWidth } from "@/components/ui/layout";
import Assistant from "@/components/Assistant";
export const metadata = sectionMetadata("/asistente");
export default function Page() {
  return (
    <main className={pageWidth + " min-h-[65vh] py-6 sm:py-10"}>
      <PublicBreadcrumbs
        items={[{ name: "Asistente de empleo", path: "/asistente" }]}
      />
      <PageSchema path="/asistente" name="Asistente de empleo" />
      <Assistant />
    </main>
  );
}
