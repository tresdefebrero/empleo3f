import { Link } from "@/components/ui/Link";
import { getTranslations } from "next-intl/server";
import { PublicBreadcrumbs } from "@/components/PublicBreadcrumbs";

import { inspectProposal } from "@/lib/proposals";
import { Confirmation } from "./confirmation";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const t = await getTranslations({
    locale: (await params).locale,
    namespace: "seo.private",
  });
  return {
    title: t("proposalConfirmation"),
    referrer: "no-referrer",
    robots: { index: false, follow: false },
  } as const;
}

export default async function ConfirmProposalPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const { token } = await searchParams;
  const value = typeof token === "string" ? token : "";
  const title = await getTranslations("seo.private");
  const t = await getTranslations("proposalConfirmation");
  const state = inspectProposal(value);
  return (
    <main className="mx-auto my-12 max-w-xl border-b-4 border-aqua bg-white p-6 shadow-sm sm:p-10">
      <PublicBreadcrumbs
        schema={false}
        items={[
          {
            name: title("proposalConfirmation"),
            path: "/propuestas/confirmar",
          },
        ]}
      />
      <Confirmation token={state === "valid" ? value : ""} initial={state} />
      <Link
        href="/"
        className="mt-6 inline-block font-semibold text-navy underline"
      >
        {t("back")}
      </Link>
    </main>
  );
}
