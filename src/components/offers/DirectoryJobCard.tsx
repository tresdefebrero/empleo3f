import type { DirectoryJobCardProps, JobFactProps } from "@/types/offers/directory";
import { Card } from "@/components/ui/Card";
import type { JobSector } from "@/types/offers/sector";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { useTranslations } from "next-intl";
import { publicOfferPath } from "@/lib/offers/public-paths";
import { sectorName } from "@/lib/offers/job-sectors";
import {
  ArrowUpRight,
  Boxes,
  HeartPulse,
  Shapes,
  Store,
  Truck,
  Utensils,
  Wrench,
  BriefcaseBusiness,
  Clock3,
  MapPin,
  type LucideIcon,
} from "@/assets/icons";

const sectorStyles = {
  Industria: {
    icon: Boxes,
    palette: "[--sector-ink:#009c98] [--sector-accent:#f5c954]",
  },
  Logística: {
    icon: Truck,
    palette: "[--sector-ink:#487ca6] [--sector-accent:#f0a33a]",
  },
  "Técnica y oficios": {
    icon: Wrench,
    palette: "[--sector-ink:#b75275] [--sector-accent:#f9ba50]",
  },
  Administración: {
    icon: BriefcaseBusiness,
    palette: "[--sector-ink:#735bab] [--sector-accent:#78c4c8]",
  },
  Comercio: {
    icon: Store,
    palette: "[--sector-ink:#c2601e] [--sector-accent:#6fbace]",
  },
  "Salud y educación": {
    icon: HeartPulse,
    palette: "[--sector-ink:#009a88] [--sector-accent:#e99cb0]",
  },
  Gastronomía: {
    icon: Utensils,
    palette: "[--sector-ink:#b45547] [--sector-accent:#f2b954]",
  },
  "Otras áreas": {
    icon: Shapes,
    palette: "[--sector-ink:#688634] [--sector-accent:#9bc9df]",
  },
} satisfies Record<JobSector, { icon: LucideIcon; palette: string }>;

function JobFact({
  icon: Icon,
  label,
  value,
}: JobFactProps) {
  if (!value) return null;
  return (
    <div className="grid min-w-0 grid-cols-[1rem_1fr] items-baseline gap-x-2">
      <dt className="contents">
        <Icon size={15} aria-hidden className="self-start text-navy" />
        <span className="sr-only">{label}</span>
      </dt>
      <dd className="min-w-0 text-pretty text-[0.79rem] leading-snug text-slate-700 [overflow-wrap:anywhere]">
        {value}
      </dd>
    </div>
  );
}

export function DirectoryJobCard({
  job,
  list,
}: DirectoryJobCardProps) {
  const t = useTranslations("offer");
  const sector = sectorName(job.title);
  const { icon: Icon, palette } = sectorStyles[sector];
  const compact = list
    ? " grid grid-cols-1 gap-2 border-b border-b-line border-l-[7px] border-l-[color:var(--sector-ink)] sm:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)_7rem] sm:items-center sm:gap-x-5"
    : " flex flex-col border-b-[7px] border-b-[color:var(--sector-ink)]";
  return (
    <Card as="article" variant="plain" className="min-w-0">
      <Link
        href={publicOfferPath(job)}
        aria-label={t("viewWithReference", { title: job.title, id: job.id })}
        className={
          palette +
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
              {sector}
            </span>
            <span className="text-[0.69rem] text-slate-600 [overflow-wrap:anywhere]">
              {t("referenceShort", { id: job.id })}
            </span>
          </div>
          <Heading
            as="h3"
            variant="small"
            weight="heavy"
            uppercase
            className="[overflow-wrap:anywhere]"
          >
            {job.title}
          </Heading>
          {job.status === "unverified" && (
            <Paragraph variant="caption" tone="warning" weight="medium" className="mt-1">
              {t("unverified")}
            </Paragraph>
          )}
          {job.status === "closed" && (
            <Paragraph variant="caption" tone="secondary" weight="medium" className="mt-1">
              {t("closed")}
            </Paragraph>
          )}
        </div>
        {(job.location || job.schedule || job.jobType) && (
          <dl
            className={
              "grid content-start rounded-sm bg-paper px-3" +
              (list ? " gap-1.5 py-2" : " mt-3 gap-2 py-3")
            }
          >
            <JobFact icon={MapPin} label={t("location")} value={job.location} />
            <JobFact icon={Clock3} label={t("schedule")} value={job.schedule} />
            <JobFact
              icon={BriefcaseBusiness}
              label={t("type")}
              value={job.jobType}
            />
          </dl>
        )}
        <span
          aria-hidden
          className={
            "inline-flex items-center gap-1.5 self-start text-[0.8rem] font-bold text-navy opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 motion-safe:transition-opacity" +
            (list
              ? " sm:col-start-3 sm:self-center sm:justify-self-end"
              : " mt-auto pt-3")
          }
        >
          {t("view")} <ArrowUpRight size={15} />
        </span>
      </Link>
    </Card>
  );
}
