import { getTranslations } from "next-intl/server";
import {
  PublicBreadcrumbs,
  offersBreadcrumb,
} from "@/components/PublicBreadcrumbs";
import { Link } from "@/i18n/navigation";
import { notFound } from "next/navigation";
import { jobDetails } from "@/lib/db";
import { PageContainer } from "@/components/ui/PageContainer";
import { ApplyForm } from "./apply-form";

export const dynamic = "force-dynamic";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const t = await getTranslations({
    locale: (await params).locale,
    namespace: "seo.private",
  });
  return { title: t("application") };
}
export default async function ApplicationPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  if (locale !== "es") notFound();
  const offersCrumb = await offersBreadcrumb();
  const title = await getTranslations("seo.private");
  const t = await getTranslations("application");
  const details = jobDetails(id);
  if (!details) notFound();
  const { job, revision } = details;
  const detailHref = "/ofertas/" + encodeURIComponent(id);
  return (
    <main className="min-h-[70vh] bg-paper pb-14 text-navy">
      <header className="bg-mint py-7 md:py-10">
        <PageContainer>
          <PublicBreadcrumbs
            schema={false}
            items={[
              offersCrumb,
              { name: job.title, path: detailHref },
              { name: title("application"), path: detailHref + "/postular" },
            ]}
          />
          <p className="border-t border-white pt-3 text-xs font-semibold tracking-wider uppercase">
            {t("reference", { id: job.id })}
          </p>
          <h1 className="mt-2 max-w-4xl text-3xl leading-tight font-light tracking-tight sm:text-5xl">
            {job.title}
          </h1>
        </PageContainer>
      </header>
      <PageContainer className="mt-6 md:mt-9">
        {job.status === "open" ? (
          <ApplyForm
            job={{ id: job.id, title: job.title, fields: job.fields }}
            revision={revision}
          />
        ) : (
          <section className="max-w-2xl rounded-lg border border-line bg-white p-6">
            <h2 className="mb-3 text-xl font-semibold">
              {job.status === "closed" ? t("closed") : t("unverified")}
            </h2>
            <p>{t("unavailable")}</p>
            <Link className="mt-3 inline-block underline" href="/#ofertas">
              {t("seeOther")}
            </Link>
          </section>
        )}
      </PageContainer>
    </main>
  );
}
