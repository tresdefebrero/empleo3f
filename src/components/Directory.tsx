"use client";

import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import {
  ArrowDown,
  ArrowRight,
  Boxes,
  BriefcaseBusiness,
  HeartPulse,
  MapPin,
  Search,
  Shapes,
  Store,
  Truck,
  Utensils,
  Wrench,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { pageWidth } from "@/components/ui/layout";
import type { Job } from "@/lib/db";

type CardJob = Pick<Job, "id" | "title" | "location" | "status"> &
  Partial<Pick<Job, "description">>;
const groups = [
  {
    name: "Industria",
    icon: Boxes,
    palette: "[--sector-ink:#009c98] [--sector-accent:#f5c954]",
    pattern:
      /produccion|ensambl|metalurg|impre|guillotin|preprensa|operador de maquina/,
  },
  {
    name: "Logística",
    icon: Truck,
    palette: "[--sector-ink:#487ca6] [--sector-accent:#f0a33a]",
    pattern: /logistica|deposito|chofer|clarkista|reparto|pedidos/,
  },
  {
    name: "Técnica y oficios",
    icon: Wrench,
    palette: "[--sector-ink:#b75275] [--sector-accent:#f9ba50]",
    pattern:
      /tecnic|mecanic|mantenimiento|herrero|electric|refriger|torner|soldad/,
  },
  {
    name: "Administración",
    icon: BriefcaseBusiness,
    palette: "[--sector-ink:#735bab] [--sector-accent:#78c4c8]",
    pattern: /administ|contab|comercio exterior|compras/,
  },
  {
    name: "Comercio",
    icon: Store,
    palette: "[--sector-ink:#c2601e] [--sector-accent:#6fbace]",
    pattern: /vended|comercial|caja|atencion al cliente/,
  },
  {
    name: "Salud y educación",
    icon: HeartPulse,
    palette: "[--sector-ink:#009a88] [--sector-accent:#e99cb0]",
    pattern: /enferm|bioquim|profesor|docen|orientador|laboratorio|terapeu/,
  },
  {
    name: "Gastronomía",
    icon: Utensils,
    palette: "[--sector-ink:#b45547] [--sector-accent:#f2b954]",
    pattern: /cocin|carnic|bartender|gastronom|mozo|moza/,
  },
];
const other = {
  name: "Otras áreas",
  icon: Shapes,
  palette: "[--sector-ink:#688634] [--sector-accent:#9bc9df]",
};
type Sector = typeof other;
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
function sector(job: CardJob): Sector {
  const title = normalize(job.title);
  return (
    groups.find((group) => group.pattern.test(title)) ??
    (/operari/.test(title) ? groups[0] : other)
  );
}
function realLocation(job: CardJob) {
  return job.location &&
    !/^(sin especificar|no informad[oa]|a confirmar)$/i.test(
      job.location.trim(),
    )
    ? job.location.trim()
    : "";
}
function facts(description: string) {
  const lines = description
    .split(/\n+/)
    .map((line) => line.replace(/^[\s•·-]+/, "").trim())
    .filter(Boolean);
  const keyPhrases = [
    /^(?:jornada|horarios?)\b/i,
    /^(?:modalidad|tipo de contrataci[oó]n|contrataci[oó]n)\b/i,
    /^(?:requisito excluyente|formaci[oó]n espec[ií]fica|experiencia|estudios)\b/i,
  ];
  return keyPhrases.flatMap((pattern) => {
    const fact = lines.find((line) => pattern.test(line) && line.length > 12);
    return fact
      ? [
          fact.replace(
            /^(?:jornada(?: laboral)?|modalidad|tipo de contrataci[oó]n|contrataci[oó]n)\s*:\s*/i,
            "",
          ),
        ]
      : [];
  });
}
function JobCard({ job }: { job: CardJob }) {
  const { icon: Icon, name, palette } = sector(job);
  const place = realLocation(job);
  const notes = facts(job.description ?? "").slice(0, place ? 2 : 3);
  return (
    <article
      className={
        palette +
        " flex min-w-0 flex-col border border-[#e1e5e5] border-b-8 border-b-[color:var(--sector-ink)] bg-white p-[clamp(0.9rem,1.65vw,1.4rem)] shadow-[0_2px_8px_rgba(15,39,54,0.13)] transition-shadow duration-200 hover:shadow-[0_4px_15px_rgba(15,39,54,0.18)] focus-within:shadow-[0_4px_15px_rgba(15,39,54,0.18)] max-[500px]:p-[1.05rem]"
      }
    >
      <div className="flex items-center justify-between gap-[0.7rem]">
        <span
          className="relative isolate inline-flex h-[2.2rem] w-9 items-center text-[color:var(--sector-ink)] before:absolute before:top-[0.1rem] before:right-[0.2rem] before:-z-10 before:size-[1.3rem] before:rounded-full before:bg-[var(--sector-accent)]"
          title={name}
        >
          <Icon className="mt-[3px]" aria-hidden size={26} strokeWidth={2} />
        </span>
        <span className="text-[0.7rem] font-semibold text-[#4d6270] [overflow-wrap:anywhere]">
          Ref. {job.id}
        </span>
      </div>
      <h3 className="mt-[0.7rem] mb-[0.65rem] text-[clamp(0.99rem,1.44vw,1.23rem)] leading-[1.19] font-[780] tracking-[-0.035em] text-[#13191d] uppercase [overflow-wrap:anywhere] max-[500px]:text-[1.13rem]">
        {job.title}
      </h3>
      <ul className="mb-[1.12rem] list-disc pl-4 text-[0.79rem] leading-[1.48] text-[#293943] [&>li]:mb-[0.2rem]">
        {place && (
          <li className="-ml-4 list-none font-semibold">
            <MapPin
              className="mr-[0.3rem] inline align-[-2px]"
              size={14}
              aria-hidden
            />
            {place}
          </li>
        )}
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
        {!place && !notes.length && <li>{name}</li>}
        {job.status === "unverified" && <li>Vigencia a confirmar</li>}
      </ul>
      <Link
        className={
          action +
          " mt-auto inline-flex items-center justify-center gap-2 self-start rounded-[2px] px-[0.8rem] py-2 text-[0.72rem]"
        }
        href={"/ofertas/" + encodeURIComponent(job.id)}
        aria-label={"Ver oferta: " + job.title}
      >
        Ver oferta <ArrowRight size={15} aria-hidden />
      </Link>
    </article>
  );
}

const grid =
  "grid grid-cols-4 gap-[clamp(0.8rem,1.6vw,1.3rem)] max-[1000px]:grid-cols-3 max-[760px]:grid-cols-2 max-[500px]:grid-cols-1";
const chip =
  "rounded-full border border-transparent bg-aqua px-[0.85rem] py-[0.32rem] text-[0.76rem] leading-[1.45] font-semibold text-[#123f5a] transition-colors duration-150 hover:bg-[#92cde5] aria-pressed:bg-[#215674] aria-pressed:text-white";
const tabStyle =
  "border-b-4 border-transparent px-[0.05rem] pt-[0.98rem] pb-[0.74rem] text-[clamp(0.91rem,1.4vw,1.02rem)] leading-[1.35] font-[550] text-[#496172] aria-selected:border-aqua aria-selected:font-bold aria-selected:text-navy max-[500px]:pt-[0.8rem]";
const action =
  "bg-navy font-[650] tracking-[0.045em] text-white uppercase no-underline hover:bg-[#0f527f]";
const secondaryAction =
  "items-center justify-center gap-2 self-start rounded-[3px] border border-navy bg-white px-[1.1rem] py-2 text-[0.84rem] font-[650] text-navy";
const pageSize = 12;
export default function Directory({ jobs }: { jobs: CardJob[] }) {
  const t = useTranslations("home");
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("");
  const [mode, setMode] = useState<"all" | "grouped">("all");
  const [limit, setLimit] = useState(pageSize);
  const resultTab = useRef<HTMLButtonElement>(null);
  const groupTab = useRef<HTMLButtonElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const allSectors = useMemo(
    () =>
      [...new Set(jobs.map((job) => sector(job).name))].sort((a, b) =>
        a.localeCompare(b, "es"),
      ),
    [jobs],
  );
  const matches = useMemo(() => {
    const term = normalize(query.trim());
    return jobs.filter(
      (job) =>
        (!area || sector(job).name === area) &&
        normalize(
          [job.id, job.title, realLocation(job), sector(job).name].join(" "),
        ).includes(term),
    );
  }, [jobs, query, area]);
  const visible = matches.slice(0, limit);
  const chooseArea = (next: string) => {
    setArea(next);
    setLimit(pageSize);
  };
  const switchMode = (next: typeof mode) => {
    setMode(next);
    setLimit(pageSize);
  };
  function tabKey(event: KeyboardEvent<HTMLButtonElement>) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next =
      event.key === "Home"
        ? "all"
        : event.key === "End"
          ? "grouped"
          : mode === "all"
            ? "grouped"
            : "all";
    switchMode(next);
    (next === "all" ? resultTab : groupTab).current?.focus();
  }
  return (
    <section
      id="ofertas"
      className="scroll-mt-4 bg-paper text-[#101a21] [&_:is(button,input,a):focus-visible]:outline-3 [&_:is(button,input,a):focus-visible]:outline-[#1278ae] [&_:is(button,input,a):focus-visible]:outline-offset-2"
    >
      <div className="bg-mint">
        <div
          className={
            pageWidth +
            " pt-[clamp(1.5rem,3.2vw,2.7rem)] pb-[1.7rem] max-[500px]:pt-[1.45rem] max-[500px]:pb-[1.2rem]"
          }
        >
          <form
            className="max-w-[50rem]"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              results.current?.focus();
            }}
          >
            <h2 className="mb-[0.85rem] text-[clamp(1.45rem,2.55vw,2.2rem)] leading-[1.2] font-normal tracking-[-0.035em] text-navy">
              <label htmlFor="jobdir-search">
                ¿Qué trabajo estás buscando?
              </label>
            </h2>
            <div className="flex min-h-[2.85rem] w-full items-center overflow-hidden rounded-[3px] border border-[#96a8b1] bg-white text-navy [&_:focus-visible]:outline-offset-[-3px]!">
              <Search className="ml-[0.85rem] shrink-0" size={19} aria-hidden />
              <input
                className="min-w-0 flex-1 self-stretch border-0 bg-white px-[0.7rem] py-[0.55rem] text-[0.9rem] text-[#182b37] placeholder:text-[#526575] max-[500px]:text-[0.83rem]"
                id="jobdir-search"
                type="search"
                value={query}
                placeholder={t("search")}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setLimit(pageSize);
                }}
              />
              <button
                className={
                  action +
                  " self-stretch px-[1.7rem] py-[0.45rem] text-[0.81rem] max-[760px]:px-[1.15rem]"
                }
                type="submit"
              >
                Buscar
              </button>
            </div>
          </form>
          <div
            className="mt-4 flex flex-wrap gap-[0.47rem] max-[500px]:gap-[0.38rem]"
            role="group"
            aria-label="Filtrar por sector"
          >
            <button
              type="button"
              className={chip}
              aria-pressed={!area}
              onClick={() => chooseArea("")}
            >
              Todos
            </button>
            {allSectors.map((s) => (
              <button
                key={s}
                type="button"
                className={chip}
                aria-pressed={area === s}
                onClick={() => chooseArea(area === s ? "" : s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="bg-white shadow-[0_1px_0_#dce4e2]">
        <div
          className={pageWidth + " flex gap-[clamp(1.2rem,3.5vw,3.25rem)]"}
          role="tablist"
          aria-label="Vista de ofertas"
        >
          <button
            ref={resultTab}
            id="jobdir-tab-all"
            className={tabStyle}
            role="tab"
            type="button"
            aria-controls="jobdir-results"
            aria-selected={mode === "all"}
            tabIndex={mode === "all" ? 0 : -1}
            onKeyDown={tabKey}
            onClick={() => switchMode("all")}
          >
            Todas las ofertas
          </button>
          <button
            ref={groupTab}
            id="jobdir-tab-grouped"
            className={tabStyle}
            role="tab"
            type="button"
            aria-controls="jobdir-results"
            aria-selected={mode === "grouped"}
            tabIndex={mode === "grouped" ? 0 : -1}
            onKeyDown={tabKey}
            onClick={() => switchMode("grouped")}
          >
            Por sector
          </button>
        </div>
      </div>
      <div
        className={
          pageWidth + " pt-[1.15rem] pb-[2.8rem] outline-offset-[-2px]"
        }
        ref={results}
        tabIndex={-1}
        role="tabpanel"
        id="jobdir-results"
        aria-labelledby={"jobdir-tab-" + mode}
      >
        <p
          className="mb-[0.85rem] text-[0.77rem] font-[550] text-[#4d6270]"
          aria-live="polite"
        >
          {matches.length} {matches.length === 1 ? "oferta" : "ofertas"}
          {area ? " · " + area : ""}
        </p>
        {mode === "all" ? (
          <div className={grid}>
            {visible.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        ) : (
          allSectors.map((s) => {
            const group = visible.filter((job) => sector(job).name === s);
            return (
              group.length > 0 && (
                <section className="[section+&]:mt-[1.7rem]" key={s}>
                  <h2 className="mb-[0.6rem] text-xl font-[650] text-navy">
                    {s}
                  </h2>
                  <div className={grid}>
                    {group.map((job) => (
                      <JobCard key={job.id} job={job} />
                    ))}
                  </div>
                </section>
              )
            );
          })
        )}
        {!matches.length && (
          <div className="py-4">
            <p className="mb-[0.7rem]">{t("empty")}</p>
            <button
              className={secondaryAction + " inline-flex"}
              onClick={() => {
                setQuery("");
                chooseArea("");
              }}
            >
              {t("reset")}
            </button>
          </div>
        )}
        {matches.length > limit && (
          <button
            className={secondaryAction + " mx-auto mt-[1.6rem] flex"}
            onClick={() => setLimit((n) => n + pageSize)}
          >
            {t("more")} <ArrowDown size={17} aria-hidden />
          </button>
        )}
      </div>
    </section>
  );
}
