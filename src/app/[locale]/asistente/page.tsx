import { pageWidth } from "@/components/ui/layout";
import Assistant from "@/components/Assistant";
export const metadata = { title: "Asistente de empleo" };
export default function Page() {
  return (
    <main className={pageWidth + " min-h-[65vh] py-6 sm:py-10"}>
      <Assistant />
    </main>
  );
}
