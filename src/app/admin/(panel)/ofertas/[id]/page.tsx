import { title } from "@/app/admin/styles";
import { notFound } from "next/navigation";
import { getAdminJobDetails } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-session";
import Link from "next/link";
import { Editor } from "../editor";
import { PublicationActions, DeleteOffer } from "../publication-actions";
import { publicationLabels, feedback } from "../publication-labels";
export default async function EditJob({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ guardada?: string; accion?: string }>;
}) {
  await requireAdmin();
  const data = getAdminJobDetails((await params).id);
  if (!data) notFound();
  const { job, revision, publication } = data;
  const { guardada, accion } = await searchParams;
  const message = guardada
    ? "Oferta guardada."
    : accion && Object.hasOwn(feedback, accion)
      ? feedback[accion]
      : "";
  const archived = publication === "archived";
  return (
    <>
      <Link
        href={archived ? "/admin/ofertas/archivo" : "/admin/ofertas"}
        className="inline-block pt-4 text-sm text-blue underline"
      >
        {archived ? "Volver al archivo" : "Volver a ofertas"}
      </Link>
      <h1 className={title}>{archived ? job.title : "Editar oferta"}</h1>
      {message && (
        <p role="status" className="mb-4 rounded-lg bg-mint p-3">
          {message}
        </p>
      )}
      <section className="mb-6 max-w-2xl rounded-lg border border-line bg-white p-4">
        <h2 className="mb-2 font-semibold">
          Publicación: {publicationLabels[publication]}
        </h2>
        <p className="mb-3 text-sm">
          {archived
            ? "Al restaurarla, podrás editarla y elegir cuándo publicarla."
            : "Archivar conserva la oferta y sus postulaciones. Podés restaurarla desde el archivo."}
        </p>
        <PublicationActions {...{ id: job.id, revision, publication }} />
      </section>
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
