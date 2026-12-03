import { Card } from "@/components/ui/Card";
import { Link } from "@/components/ui/Link";
import { getTranslations } from "next-intl/server";
import { PublicBreadcrumbs } from "@/components/site/PublicBreadcrumbs";

import { inspectProposal } from "@/services/proposals/submission";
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
    <Card as="main" variant="confirmation">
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
    </Card>
  );
}
