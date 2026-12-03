import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleCheck,
  ExternalLink,
  MapPin,
  Search,
} from "lucide-react";
import { jobDetails } from "@/lib/db";
import { ApplyForm } from "./apply-form";
import { listingCopy } from "./listing-copy";
import { ListingTools } from "./listing-tools";
import { pageWidth } from "@/components/ui/layout";
const width = pageWidth + " print:w-full";
const action =
  "inline-flex min-h-11 items-center gap-2 rounded-full bg-navy px-4 py-2 text-sm leading-tight font-semibold text-white hover:brightness-110 [&_svg]:shrink-0";
const secondary =
  "mt-2 inline-flex min-h-10 items-center gap-2 text-sm underline underline-offset-4 [&_svg]:shrink-0";
export const dynamic = "force-dynamic";

export default async function JobPage({
  params,
}: {
  params: Promise<{ id: string; locale: string }>;
}) {
  const { id, locale } = await params;
  if (locale !== "es") notFound();
  const data = jobDetails(id);
  if (!data) notFound();
  const { job, sourceUrl, revision, fieldsComplete } = data;
  const { intro, sections } = listingCopy(job.description);
  const status =
    job.status === "open"
      ? "Convocatoria abierta"
      : job.status === "closed"
        ? "Convocatoria cerrada"
        : "Vigencia a confirmar";
  const place =
    job.location && job.location.toLowerCase() !== "sin especificar"
      ? job.location
      : "";
  const partial = job.status === "open" && !fieldsComplete;
  const sourceLabel =
    job.source === sourceUrl ? "Ver convocatoria original" : job.source;
  const publicText = [
    job.title,
    status,
    "Referencia: " + job.id,
    place,
    job.description,
    "Fuente: " + (sourceUrl || job.source),
  ]
    .filter(Boolean)
    .join("\n\n");
  return (
    <main className="min-h-[70vh] bg-white text-navy [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-4 [&_:focus-visible]:outline-cyan-700">
      <header className="bg-[#b6e9df] pt-7 pb-9 lg:pt-10 lg:pb-12 print:bg-white print:py-0">
        <div className={width}>
          <div className="border-b border-white pb-2 text-xs font-semibold tracking-widest uppercase print:border-gray-300">
            Empleo
          </div>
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
              <p className="my-3 flex flex-wrap items-center gap-1 text-sm [&_a]:inline-flex [&_a]:items-center [&_a]:gap-1 [&_a]:underline [&_a]:underline-offset-2 print:block print:break-all">
                Fuente:{" "}
                {sourceUrl ? (
                  <a href={sourceUrl} rel="noopener noreferrer">
                    {sourceLabel}
                    <ExternalLink size={13} />
                  </a>
                ) : (
                  sourceLabel
                )}
              </p>
              <div className="flex flex-wrap gap-2 [&_span]:inline-flex [&_span]:min-h-7 [&_span]:items-center [&_span]:gap-1 [&_span]:rounded-full [&_span]:border [&_span]:border-[#669b93] [&_span]:px-3 [&_span]:text-xs [&_span]:font-medium">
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
              sourceUrl={sourceUrl}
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
          {job.status === "open" && <a href="#postular">Postularme</a>}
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
            {partial && (
              <p>
                Esta ficha reproduce las preguntas que se pudieron verificar. La
                convocatoria oficial puede incluir más secciones.
              </p>
            )}
            {job.status === "unverified" && (
              <p>
                La vigencia y los campos del formulario de origen están
                pendientes de confirmación.
              </p>
            )}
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
              {sourceUrl && (
                <a
                  className={action}
                  href={sourceUrl}
                  rel="noopener noreferrer"
                >
                  Postularme en la fuente oficial
                  <ExternalLink size={16} />
                </a>
              )}
              <a className={sourceUrl ? secondary : action} href="#postular">
                Probar el formulario
                <ArrowRight size={16} />
              </a>
            </>
          )}
          {job.status !== "open" && (
            <>
              <Link className={action} href="/#ofertas">
                Ver otras búsquedas
                <ArrowRight size={16} />
              </Link>
              {sourceUrl && (
                <a className={secondary} href={sourceUrl}>
                  Consultar fuente oficial
                  <ExternalLink size={15} />
                </a>
              )}
            </>
          )}
        </aside>
        {job.status === "open" && (
          <div className="order-4 min-w-0 md:order-none md:col-span-2 lg:col-start-2 print:hidden">
            <ApplyForm job={job} revision={revision} sourceUrl={sourceUrl} />
          </div>
        )}
      </div>
    </main>
  );
}
