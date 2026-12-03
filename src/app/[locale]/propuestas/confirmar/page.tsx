import { PublicBreadcrumbs } from "@/components/PublicBreadcrumbs";
import { Link } from "@/i18n/navigation";
import { inspectProposal } from "@/lib/proposals";
import { Confirmation } from "./confirmation";

export const metadata = {
  title: "Confirmar propuesta",
  referrer: "no-referrer" as const,
  robots: { index: false, follow: false },
};

export default async function ConfirmProposalPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const { token } = await searchParams;
  const value = typeof token === "string" ? token : "";
  const state = inspectProposal(value);
  return (
    <main className="mx-auto my-12 max-w-xl border-b-4 border-aqua bg-white p-6 shadow-sm sm:p-10">
      <PublicBreadcrumbs
        schema={false}
        items={[{ name: "Confirmar propuesta", path: "/propuestas/confirmar" }]}
      />
      <Confirmation token={state === "valid" ? value : ""} initial={state} />
      <Link
        href="/"
        className="mt-6 inline-block font-semibold text-navy underline"
      >
        Volver al portal de empleo
      </Link>
    </main>
  );
}
