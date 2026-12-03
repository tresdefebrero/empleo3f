"use client";

import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import {
  ArrowDown,
  LayoutGrid,
  List,
  Boxes,
  BriefcaseBusiness,
  HeartPulse,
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
import { DirectoryJobCard } from "./DirectoryJobCard";
import { SelectInput } from "./ui/ApplicationInputs";

type CardJob = {
  id: string;
  title: string;
  location: string;
  status: string;
  schedule: string;
  jobType: string;
};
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
function searchLocations(job: CardJob) {
  const places = job.location ? [job.location] : [];
  if (/^remot[oa]$/i.test(job.jobType)) places.push("Remoto");
  return places;
}
export default function Directory({ jobs }: { jobs: CardJob[] }) {
  const t = useTranslations("home");
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [order, setOrder] = useState("reference");
  const layout = view === "grid" ? grid : "grid grid-cols-1 gap-3";
  const places = useMemo(
    () =>
      [...new Set(jobs.flatMap(searchLocations))].sort((a, b) =>
        a.localeCompare(b, "es"),
      ),
    [jobs],
  );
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
    const filtered = jobs.filter(
      (job) =>
        (!area || sector(job).name === area) &&
        (!location || searchLocations(job).includes(location)) &&
        normalize(
          [job.id, job.title, ...searchLocations(job), sector(job).name].join(
            " ",
          ),
        ).includes(term),
    );
    if (order === "title")
      filtered.sort((a, b) => a.title.localeCompare(b.title, "es"));
    if (order === "location")
      filtered.sort(
        (a, b) =>
          Number(!a.location) - Number(!b.location) ||
          a.location.localeCompare(b.location, "es") ||
          a.title.localeCompare(b.title, "es"),
      );
    return filtered;
  }, [jobs, query, area, location, order]);
  const available = matches.filter((job) => job.status === "open").length;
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
            className="grid items-end gap-3 md:grid-cols-[minmax(0,2fr)_minmax(13rem,1fr)]"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              results.current?.focus();
            }}
          >
            <div>
              <h2 className="mb-[0.85rem] text-[clamp(1.45rem,2.55vw,2.2rem)] leading-[1.2] font-normal tracking-[-0.035em] text-navy">
                <label htmlFor="jobdir-search">
                  ¿Qué trabajo estás buscando?
                </label>
              </h2>
              <div className="flex min-h-[2.85rem] w-full items-center overflow-hidden rounded-[3px] border border-[#96a8b1] bg-white text-navy [&_:focus-visible]:outline-offset-[-3px]!">
                <Search
                  className="ml-[0.85rem] shrink-0"
                  size={19}
                  aria-hidden
                />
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
            </div>
            <SelectInput
              id="jobdir-location"
              name="location"
              label="Localidad"
              autocomplete
              options={["Todas las localidades", ...places]}
              placeholder="Todas las localidades"
              value={location}
              onChange={(value) => {
                setLocation(value === "Todas las localidades" ? "" : value);
                setLimit(pageSize);
              }}
            />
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
        <div className="mb-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
          <p className="font-semibold text-navy" aria-live="polite">
            {available}{" "}
            {available === 1 ? "empleo disponible" : "empleos disponibles"}
            {matches.length > available && (
              <span className="ml-2 text-sm font-normal">
                · {matches.length - available} por confirmar
              </span>
            )}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-navy">
              Ordenar por
              <select
                className="min-h-10 rounded border border-line bg-white px-2 font-medium"
                value={order}
                onChange={(event) => {
                  setOrder(event.target.value);
                  setLimit(pageSize);
                }}
              >
                <option value="reference">Mayor referencia</option>
                <option value="title">Puesto (A–Z)</option>
                <option value="location">Localidad (A–Z)</option>
              </select>
            </label>
            <div
              role="group"
              aria-label="Presentación de resultados"
              className="inline-flex overflow-hidden rounded border border-line"
            >
              {(
                [
                  { key: "grid", label: "Grilla", icon: LayoutGrid },
                  { key: "list", label: "Lista", icon: List },
                ] as const
              ).map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  title={label}
                  aria-label={label}
                  aria-pressed={view === key}
                  onClick={() => setView(key)}
                  className="grid size-10 place-items-center text-navy hover:bg-mint aria-pressed:bg-navy aria-pressed:text-white focus-visible:-outline-offset-4!"
                >
                  <Icon size={18} aria-hidden />
                </button>
              ))}
            </div>
          </div>
        </div>
        {mode === "all" ? (
          <div className={layout}>
            {visible.map((job) => (
              <DirectoryJobCard
                key={job.id}
                job={job}
                sector={sector(job)}
                list={view === "list"}
              />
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
                  <div className={layout}>
                    {group.map((job) => (
                      <DirectoryJobCard
                        key={job.id}
                        job={job}
                        sector={sector(job)}
                        list={view === "list"}
                      />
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
                setLocation("");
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
