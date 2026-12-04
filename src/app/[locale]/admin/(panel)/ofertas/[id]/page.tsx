import { publicOfferPath } from "@/lib/offers/public-paths";
import { Card } from "@/components/ui/Card";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";

import { notFound } from "next/navigation";
import { getAdminJobDetails, getJob } from "@/services/offers/queries";
import { requirePanelAccess } from "@/lib/auth/admin-session";

import { Editor } from "../editor";
import { PublicationActions, DeleteOffer } from "../publication-actions";
import { getTranslations } from "next-intl/server";

export default async function EditJob({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const access = await requirePanelAccess();
  const { id } = await params;
  if (access.mode === "viewer") {
    const job = getJob(id);
    if (!job) notFound();
    const t = await getTranslations("viewerTables");
    return (
      <>
        <Link variant="inline" href="/admin/ofertas">{t("back")}</Link>
        <Heading as="h1" variant="page" className="my-6">{job.title}</Heading>
        <Card padding="standard">
          <Paragraph>{job.location}</Paragraph>
          <Paragraph className="my-4 whitespace-pre-line">{job.description}</Paragraph>
          <Link variant="inline" href={publicOfferPath(job)}>{t("publicOffer")}</Link>
        </Card>
      </>
    );
  }
  const data = getAdminJobDetails(id);
  if (!data) notFound();
  const t = await getTranslations("adminOfferEditor");
  const { job, revision, publication } = data;
  const archived = publication === "archived";
  return (
    <>
      <Link
        href={archived ? "/admin/ofertas/archivo" : "/admin/ofertas"}
        className="inline-block pt-4 text-sm text-blue underline"
      >
        {t(archived ? "pages.backToArchive" : "pages.backToOffers")}
      </Link>
      <Heading as="h1" variant="page" className="my-6">
        {archived ? job.title : t("pages.edit")}
      </Heading>
      <Card padding="compact" className="mb-6 max-w-2xl">
        <Heading as="h2" variant="label" className="mb-2">
          {t("publication.summary", { status: t(`publication.status.${publication}`) })}
        </Heading>
        <Paragraph variant="small" className="mb-3">
          {t(archived ? "publication.archivedHint" : "publication.archiveHint")}
        </Paragraph>
        <PublicationActions {...{ id: job.id, revision, publication }} />
      </Card>
      {!archived && (
        <Editor
          key={revision}
          job={job}
          revision={revision}
          publication={publication}
        />
      )}
      <DeleteOffer id={job.id} revision={revision} />
    </>
  );
}
