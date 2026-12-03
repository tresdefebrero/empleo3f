import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { jobDetails } from "@/lib/db";
import { pageWidth } from "@/components/ui/layout";
import { ApplyForm } from "./apply-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Postulación | Empleo 3F" };
export default async function ApplicationPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  if (locale !== "es") notFound();
  const details = jobDetails(id);
  if (!details) notFound();
  const { job, revision } = details;
  const detailHref = "/ofertas/" + encodeURIComponent(id);
  return (
    <main className="min-h-[70vh] bg-paper pb-14 text-navy">
      <header className="bg-mint py-7 md:py-10">
        <div className={pageWidth}>
          <Link
            className="mb-5 inline-flex items-center gap-2 text-sm underline-offset-4 hover:underline"
            href={detailHref}
          >
            <ArrowLeft size={16} />
            Volver a la oferta
          </Link>
          <p className="border-t border-white pt-3 text-xs font-semibold tracking-wider uppercase">
            Postulación · Ref. {job.id}
          </p>
          <h1 className="mt-2 max-w-4xl text-3xl leading-tight font-light tracking-tight sm:text-5xl">
            {job.title}
          </h1>
        </div>
      </header>
      <div className={pageWidth + " mt-6 md:mt-9"}>
        {job.status === "open" ? (
          <ApplyForm
            job={{ id: job.id, title: job.title, fields: job.fields }}
            revision={revision}
          />
        ) : (
          <section className="max-w-2xl rounded-lg border border-line bg-white p-6">
            <h2 className="mb-3 text-xl font-semibold">
              {job.status === "closed"
                ? "Convocatoria cerrada"
                : "Vigencia pendiente de confirmación"}
            </h2>
            <p>Esta oferta no recibe postulaciones.</p>
            <Link className="mt-3 inline-block underline" href="/#ofertas">
              Ver otras búsquedas
            </Link>
          </section>
        )}
      </div>
    </main>
  );
}
