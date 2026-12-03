import { directoryFacts } from "@/lib/directory-facts";
import {
  PublicBreadcrumbs,
  JobSchema,
  offersCrumb,
} from "@/components/PublicBreadcrumbs";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleCheck,
  MapPin,
  Search,
} from "lucide-react";
import { jobDetails } from "@/lib/db";
import { listingCopy } from "./listing-copy";
import { ListingTools } from "./listing-tools";
import { pageWidth } from "@/components/ui/layout";
const width = pageWidth + " print:w-full";
const action =
  "inline-flex min-h-11 items-center gap-2 rounded-full bg-navy px-4 py-2 text-sm leading-tight font-semibold text-white hover:brightness-110 [&_svg]:shrink-0";
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = jobDetails(id);
  if (!data) notFound();
  const { job } = data;
  const text = job.description.replace(/\s+/g, " ").trim();
  const description =
    text.length > 170 ? text.slice(0, 167).replace(/\s+\S*$/, "") + "…" : text;
  return pageMetadata(
    "/ofertas/" + encodeURIComponent(id),
    job.title,
    description || job.title,
    job.status === "open",
    data.revision,
  );
}

export default async function JobPage({
  params,
}: {
  params: Promise<{ id: string; locale: string }>;
}) {
  const { id, locale } = await params;
  if (locale !== "es") notFound();
  const data = jobDetails(id);
  if (!data) notFound();
  const { job } = data;
  const { intro, sections } = listingCopy(job.description);
  const status =
    job.status === "open"
      ? "Convocatoria abierta"
      : job.status === "closed"
        ? "Convocatoria cerrada"
        : "Vigencia a confirmar";
  const place = directoryFacts(job).location;
  const publicText = [
    job.title,
    status,
    "Referencia: " + job.id,
    place,
    job.description,
  ]
    .filter(Boolean)
    .join("\n\n");
  return (
    <main className="min-h-[70vh] bg-white text-navy [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-4 [&_:focus-visible]:outline-cyan-700">
      <header className="bg-[#b6e9df] pt-7 pb-9 lg:pt-10 lg:pb-12 print:bg-white print:py-0">
        <div className={width}>
          <PublicBreadcrumbs
            schema={job.status === "open"}
            items={[
              offersCrumb,
              {
                name: job.title,
                path: "/ofertas/" + encodeURIComponent(job.id),
              },
            ]}
          />
          <JobSchema job={job} location={place} />
          <div className="grid items-start gap-5 pt-6 md:grid-cols-[minmax(0,1fr)_auto] lg:gap-14 print:block">
            <div>
              <h1 className="m-0 text-[clamp(2.2rem,4.4vw,4.2rem)] leading-[1.08] font-light tracking-[-.045em] text-balance print:text-3xl">
                {job.title}
              </h1>
              {intro && (
                <p className="mt-4 max-w-[75ch] text-base leading-relaxed lg:text-lg print:text-[10pt]">
                  {intro}
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-2 [&_span]:inline-flex [&_span]:min-h-7 [&_span]:items-center [&_span]:gap-1 [&_span]:rounded-full [&_span]:border [&_span]:border-[#669b93] [&_span]:px-3 [&_span]:text-xs [&_span]:font-medium">
                <span>{status}</span>
                <span>Ref. {job.id}</span>
                {place && (
                  <span>
                    <MapPin size={13} />
                    {place}
                  </span>
                )}
              </div>
            </div>
            <ListingTools
              id={job.id}
              title={job.title}
              publicText={publicText}
            />
          </div>
        </div>
      </header>
      <nav
        aria-label="Navegación de ofertas"
        className="border-b border-slate-200 bg-slate-50 print:hidden"
      >
        <div
          className={
            width +
            " flex min-h-12 items-center gap-3 text-xs sm:gap-5 sm:text-sm [&_a]:inline-flex [&_a]:items-center [&_a]:gap-2 [&_a:hover]:underline"
          }
        >
          <Link href="/#ofertas">
            <ArrowLeft size={17} />
            Volver
          </Link>
          <span className="border-l border-slate-300 pl-3 sm:pl-5">Oferta</span>
          <Link className="ml-auto" href="/#jobdir-search">
            <Search size={16} />
            Hacer otra búsqueda
          </Link>
        </div>
      </nav>
      <div
        className={
          width +
          " grid gap-6 py-8 md:grid-cols-[minmax(0,1fr)_14rem] lg:grid-cols-[minmax(8rem,.75fr)_minmax(0,2.7fr)_minmax(12rem,1.05fr)] lg:gap-9 lg:py-14 print:block print:py-2"
        }
      >
        <nav
          className="order-2 flex flex-wrap items-baseline gap-3 border-l-2 border-teal-300 pl-4 md:order-none md:col-span-2 lg:col-span-1 lg:block [&_h2]:mb-2 [&_h2]:font-semibold [&_a]:block [&_a]:py-1 [&_a]:text-sm [&_a:hover]:underline print:hidden"
          aria-label="Secciones de la ficha"
        >
          <h2>En esta página</h2>
          {sections.map((s) => (
            <a key={s.id} href={"#" + s.id}>
              {s.title}
            </a>
          ))}
          <a href="#convocatoria">Convocatoria</a>
        </nav>
        <article className="order-3 min-w-0 md:order-none [&_section]:mb-7 [&_section]:scroll-mt-4 [&_h2]:mb-3 [&_h2]:flex [&_h2]:items-center [&_h2]:gap-2 [&_h2]:text-xl [&_h2]:leading-tight [&_h2]:font-semibold [&_h2]:tracking-tight lg:[&_h2]:text-2xl [&_svg]:shrink-0 [&_svg]:text-teal-700 [&_p]:my-2 [&_p]:text-[.96rem] [&_p]:leading-relaxed [&_p]:text-slate-700 print:[&_h2]:break-after-avoid print:[&_p]:text-[10pt]">
          {sections.map((section) => (
            <section key={section.id} id={section.id}>
              <h2>
                <CircleCheck size={23} aria-hidden />
                {section.title}
              </h2>
              {section.lines.map((line, i) =>
                line.bullet ? (
                  <p
                    key={i}
                    className="flex items-baseline gap-2 [&_svg]:translate-y-0.5"
                  >
                    <Check size={16} aria-hidden />
                    {line.text}
                  </p>
                ) : (
                  <p key={i}>{line.text}</p>
                ),
              )}
            </section>
          ))}
          <section id="convocatoria">
            <h2>
              <CircleCheck size={23} aria-hidden />
              Convocatoria
            </h2>
            <p>{status}.</p>
            {job.status === "closed" && (
              <p>El período de postulación finalizó.</p>
            )}
          </section>
        </article>
        <aside className="order-1 self-start rounded-lg border border-[#c7e4d9] bg-[#e7f6f0] p-5 md:order-none [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:leading-tight [&_h2]:font-semibold [&_h2]:tracking-tight [&_p]:mb-4 [&_p]:text-sm [&_p]:leading-relaxed print:hidden">
          <h2>
            {job.status === "open" ? "¿Te interesa esta oferta?" : status}
          </h2>
          {job.status === "open" && (
            <>
              <p>Revisá los requisitos y completá tu postulación.</p>
              <Link
                className={action}
                href={`/ofertas/${encodeURIComponent(id)}/postular`}
              >
                Iniciar postulación <ArrowRight size={16} aria-hidden />
              </Link>
            </>
          )}
          {job.status !== "open" && (
            <>
              <Link className={action} href="/#ofertas">
                Ver otras búsquedas
                <ArrowRight size={16} />
              </Link>
            </>
          )}
        </aside>
      </div>
    </main>
  );
}
