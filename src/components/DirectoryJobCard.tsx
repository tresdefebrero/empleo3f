import {
  ArrowUpRight,
  BriefcaseBusiness,
  Clock3,
  MapPin,
  type LucideIcon,
} from "lucide-react";
import { Link } from "@/i18n/navigation";

type DirectoryCardJob = {
  id: string;
  title: string;
  status: string;
  location: string;
  schedule: string;
  jobType: string;
};

type Sector = { name: string; icon: LucideIcon; palette: string };

function JobFact({
  icon: Icon,
  label,
  value,
  fallback,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  fallback: string;
}) {
  return (
    <div className="grid min-w-0 grid-cols-[1rem_1fr] items-baseline gap-x-2">
      <dt className="contents">
        <Icon size={15} aria-hidden className="self-start text-navy" />
        <span className="sr-only">{label}</span>
      </dt>
      <dd className="min-w-0 text-pretty text-[0.79rem] leading-snug text-slate-700 [overflow-wrap:anywhere]">
        {value || fallback}
      </dd>
    </div>
  );
}

export function DirectoryJobCard({
  job,
  sector,
  list,
}: {
  job: DirectoryCardJob;
  sector: Sector;
  list: boolean;
}) {
  const Icon = sector.icon;
  const compact = list
    ? " grid grid-cols-1 gap-2 border-b border-b-line border-l-[7px] border-l-[color:var(--sector-ink)] sm:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)_7rem] sm:items-center sm:gap-x-5"
    : " flex flex-col border-b-[7px] border-b-[color:var(--sector-ink)]";
  return (
    <article className="min-w-0">
      <Link
        href={"/ofertas/" + encodeURIComponent(job.id)}
        aria-label={job.title + " · Ver oferta " + job.id}
        className={
          sector.palette +
          " group h-full min-w-0 border border-line bg-white p-4 text-ink no-underline shadow-[0_2px_8px_#0f273621] hover:shadow-[0_4px_15px_#0f27362e] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue motion-safe:transition-shadow xl:p-5" +
          compact
        }
      >
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-navy">
              <span className="relative isolate inline-flex size-8 items-center text-[color:var(--sector-ink)] before:absolute before:top-0 before:right-0 before:-z-10 before:size-5 before:rounded-full before:bg-[var(--sector-accent)]">
                <Icon aria-hidden size={24} />
              </span>
              {sector.name}
            </span>
            <span className="text-[0.69rem] text-slate-600 [overflow-wrap:anywhere]">
              Ref. {job.id}
            </span>
          </div>
          <h3 className="text-[clamp(1rem,1.4vw,1.2rem)] leading-tight font-extrabold tracking-tight uppercase [overflow-wrap:anywhere]">
            {job.title}
          </h3>
          {job.status === "unverified" && (
            <p className="mt-1 text-xs font-medium text-amber-800">
              Vigencia a confirmar
            </p>
          )}
          {job.status === "closed" && (
            <p className="mt-1 text-xs font-medium text-slate-700">
              Convocatoria cerrada
            </p>
          )}
        </div>
        <dl
          className={
            "grid content-start rounded-sm bg-paper px-3" +
            (list ? " gap-1.5 py-2" : " mt-3 gap-2 py-3")
          }
        >
          <JobFact
            icon={MapPin}
            label="Lugar de trabajo"
            value={job.location}
            fallback="Ubicación sin informar"
          />
          <JobFact
            icon={Clock3}
            label="Jornada"
            value={job.schedule}
            fallback="Jornada sin informar"
          />
          <JobFact
            icon={BriefcaseBusiness}
            label="Tipo de empleo"
            value={job.jobType}
            fallback="Tipo de empleo sin informar"
          />
        </dl>
        <span
          aria-hidden
          className={
            "inline-flex items-center gap-1.5 self-start text-[0.8rem] font-bold text-navy opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 motion-safe:transition-opacity" +
            (list
              ? " sm:self-center sm:justify-self-end"
              : " mt-auto pt-3")
          }
        >
          Ver oferta <ArrowUpRight size={15} />
        </span>
      </Link>
    </article>
  );
}
