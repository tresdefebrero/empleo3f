import { pageWidth } from "@/components/ui/layout";
import Subscribe from "@/components/Subscribe";
export const metadata = { title: "Alertas de empleo" };
export default function Page() {
  return (
    <main className={pageWidth + " min-h-[65vh] py-6 sm:py-10"}>
      <Subscribe />
    </main>
  );
}
