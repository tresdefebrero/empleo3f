import { title } from "@/app/admin/styles";
import { notFound } from "next/navigation";
import { jobDetails } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-session";
import { Editor } from "../editor";
export default async function EditJob({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ guardada?: string }>;
}) {
  await requireAdmin();
  const data = jobDetails((await params).id);
  if (!data) notFound();
  return (
    <>
      <h1 className={title}>Editar oferta</h1>
      {(await searchParams).guardada && <p role="status">Oferta guardada.</p>}
      <Editor key={data.revision} job={data.job} revision={data.revision} />
    </>
  );
}
