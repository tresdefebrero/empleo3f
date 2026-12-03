import { JobDirectory } from "@/components/JobDirectory";
export const dynamic = "force-dynamic";
export const metadata = { title: "Ofertas de empleo" };
export default function Page() {
  return (
    <main>
      <h1 className="sr-only">Ofertas de empleo</h1>
      <JobDirectory />
    </main>
  );
}
