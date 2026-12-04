import { Card } from "@/components/ui/Card";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";

import { notFound } from "next/navigation";
import { getAdminJobDetails } from "@/services/offers/queries";
import { requireAdmin } from "@/lib/auth/admin-session";

import { Editor } from "../editor";
import { PublicationActions, DeleteOffer } from "../publication-actions";
import { publicationLabels } from "@/constants/admin/publication";

export default async function EditJob({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const data = getAdminJobDetails((await params).id);
  if (!data) notFound();
  const { job, revision, publication } = data;
  const archived = publication === "archived";
  return (
    <>
      <Link
        href={archived ? "/admin/ofertas/archivo" : "/admin/ofertas"}
        className="inline-block pt-4 text-sm text-blue underline"
      >
        {archived ? "Volver al archivo" : "Volver a ofertas"}
      </Link>
      <Heading as="h1" variant="page" className="my-6">
        {archived ? job.title : "Editar oferta"}
      </Heading>
      <Card padding="compact" className="mb-6 max-w-2xl">
        <Heading as="h2" variant="label" className="mb-2">
          Publicación: {publicationLabels[publication]}
        </Heading>
        <Paragraph variant="small" className="mb-3">
          {archived
            ? "Al restaurarla, podrás editarla y elegir cuándo publicarla."
            : "Archivar conserva la oferta y sus postulaciones. Podés restaurarla desde el archivo."}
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
