"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight, ChevronDown, Search } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { pageWidth } from "@/components/ui/layout";
import { ClearSearch, useDebouncedSearch } from "@/components/ui/search";
import { focus } from "@/components/municipal-styles";
import { openAssistantInPlace } from "@/components/assistant-launch";
import { HelpArt } from "./HelpArt";

const sections = [
  { id: "guias", label: "Guías" },
  { id: "preguntas", label: "Preguntas frecuentes" },
  { id: "glosario", label: "Glosario" },
] as const;
type Section = (typeof sections)[number]["id"];
type Guide = { title: string; action: string; steps: string[]; href: string };
type Entry = [string, string];
type Props = { guides: Guide[]; questions: Entry[]; terms: Entry[] };

const guideStyles = [
  { kind: "search", stripe: "border-b-[#66afab]" },
  { kind: "apply", stripe: "border-b-[#edaf54]" },
  { kind: "alerts", stripe: "border-b-[#7ab4d0]" },
  { kind: "offer", stripe: "border-b-[#e58d78]" },
  { kind: "skill", stripe: "border-b-[#aaa0c3]" },
  { kind: "assistant", stripe: "border-b-[#8fae72]" },
] as const;

const fold = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("es-AR");

const cvGuide: Guide = {
  title: "Cómo armar tu CV",
  action: "Ir a la guía y al generador de CV",
  href: "/ayuda/cv",
  steps: [],
};
const cvStyle = { kind: "cv", stripe: "border-b-[#66afab]" } as const;
function filterHelp(query: string, { guides, questions, terms }: Props) {
  const words = fold(query.trim()).split(/\s+/).filter(Boolean);
  function matches(text: string) {
    const searchable = fold(text);
    return words.every((word) => searchable.includes(word));
  }
  const guidesFound = guides
    .map((guide, index) => ({
      guide,
      style: guideStyles[index % guideStyles.length],
    }))
    .filter(({ guide }) =>
      matches([guide.title, guide.action, ...guide.steps].join(" ")),
    );
  return {
    guias:
      words.length &&
      matches(
        "Cómo armar tu CV currículum curriculum vitae primer empleo sin experiencia generador crear preparar descargar PDF",
      )
        ? [{ guide: cvGuide, style: cvStyle }, ...guidesFound]
        : guidesFound,
    preguntas: questions.filter((entry) => matches(entry.join(" "))),
    glosario: terms.filter((entry) => matches(entry.join(" "))),
  };
}

function GuideCard({
  guide,
  style,
}: {
  guide: Guide;
  style: (typeof guideStyles)[number];
}) {
  return (
    <details
      className={
        "group relative min-w-0 self-start border border-line border-b-[6px] bg-white shadow-[0_3px_12px_#17334c12] open:shadow-md " +
        style.stripe
      }
    >
      <summary
        className={
          focus +
          " grid min-h-30 cursor-pointer list-none grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-3 p-5 pb-6 hover:bg-paper sm:grid-cols-[4rem_minmax(0,1fr)_auto] [&::-webkit-details-marker]:hidden"
        }
      >
        <HelpArt kind={style.kind} className="w-full" />
        <h3 className="text-base leading-tight font-bold text-navy sm:text-lg">
          {guide.title}
        </h3>
        <ChevronDown
          size={18}
          aria-hidden
          className="shrink-0 text-navy group-open:rotate-180 motion-safe:transition-transform"
        />
      </summary>
      <div className="border-t border-line px-5 pt-4 pb-6">
        <ol className="space-y-2 list-decimal pl-5 text-sm leading-relaxed text-ink marker:font-bold marker:text-navy">
          {guide.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <Link
          href={guide.href}
          onClick={
            style.kind === "assistant" ? openAssistantInPlace : undefined
          }
          aria-haspopup={style.kind === "assistant" ? "dialog" : undefined}
          aria-controls={
            style.kind === "assistant" ? "asistente-flotante" : undefined
          }
          className={
            focus +
            " mt-4 inline-flex min-h-10 items-center gap-2 bg-navy px-4 py-2 text-sm font-semibold text-white hover:underline"
          }
        >
          {guide.action}
          <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
    </details>
  );
}

export function HelpDirectory(props: Props) {
  const [section, setSection] = useState<Section>("guias");
  const [query, setQuery] = useState("");
  const results = filterHelp(query, props);
  const input = useRef<HTMLInputElement>(null);
  const tabList = useRef<HTMLDivElement>(null);
  const searching = Boolean(query.trim());

  function select(next: Section, historyMode: "pushState" | "replaceState") {
    setSection(next);
    const url = new URL(window.location.href);
    if (url.hash !== "#" + next) {
      url.hash = next;
      window.history[historyMode](null, "", url);
    }
  }
  const search = useDebouncedSearch("", (text) => {
    setQuery(text);
    if (!text.trim()) return;
    const found = filterHelp(text, props);
    if (!found[section].length) {
      const next = sections.find((s) => found[s.id].length);
      if (next) select(next.id, "replaceState");
    }
  });
  useEffect(() => {
    function restore() {
      const hash = window.location.hash.slice(1);
      const tab = sections.find((s) => s.id === hash);
      if (tab) setSection(tab.id);
      else if (!hash) setSection("guias");
    }
    restore();
    window.addEventListener("hashchange", restore);
    window.addEventListener("popstate", restore);
    return () => {
      window.removeEventListener("hashchange", restore);
      window.removeEventListener("popstate", restore);
    };
  }, []);
  function move(event: KeyboardEvent<HTMLButtonElement>, i: number) {
    const n = sections.length;
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? n - 1
          : event.key === "ArrowLeft"
            ? (i + n - 1) % n
            : event.key === "ArrowRight"
              ? (i + 1) % n
              : undefined;
    if (next === undefined) return;
    event.preventDefault();
    select(sections[next].id, "pushState");
    tabList.current
      ?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
      [next]?.focus();
  }
  function clear() {
    search.flush("");
    input.current?.focus();
  }
  const count = results[section].length;
  const total = sections.reduce(
    (sum, item) => sum + results[item.id].length,
    0,
  );
  return (
    <section aria-label="Directorio de ayuda" className="text-navy">
      <div className="bg-mint py-6 sm:py-8">
        <div className={pageWidth}>
          <form
            role="search"
            aria-label="Buscar en la ayuda"
            onSubmit={(event) => {
              event.preventDefault();
              search.flush();
            }}
            className="max-w-3xl"
          >
            <label
              htmlFor="buscar-ayuda"
              className="mb-3 block text-xl leading-tight font-medium tracking-tight sm:text-2xl"
            >
              ¿Con qué necesitás ayuda?
            </label>
            <div className="flex items-stretch">
              <div className="relative min-w-0 grow">
                <Search
                  size={18}
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-navy"
                />
                <input
                  ref={input}
                  id="buscar-ayuda"
                  autoComplete="off"
                  className={
                    focus +
                    " h-12 w-full border border-navy/25 bg-white pr-11 pl-10 text-base text-ink placeholder:text-slate-600 [&::-webkit-search-cancel-button]:hidden"
                  }
                  type="search"
                  value={search.value}
                  placeholder="Por ejemplo, CV, alertas o taller"
                  onChange={(event) => search.change(event.target.value)}
                />
                {search.value && (
                  <ClearSearch
                    label="Limpiar búsqueda de ayuda"
                    onClear={clear}
                  />
                )}
              </div>
              <button
                type="submit"
                className={
                  focus +
                  " bg-navy px-4 text-sm font-bold tracking-wide text-white uppercase hover:bg-blue sm:px-6"
                }
              >
                Buscar
              </button>
            </div>
          </form>
        </div>
      </div>
      <div className={pageWidth + " pb-8 sm:pb-10"}>
        <div
          ref={tabList}
          role="tablist"
          aria-label="Secciones de ayuda"
          className="mb-6 flex border-b border-line"
        >
          {sections.map(({ id, label }, i) => (
            <button
              type="button"
              key={id}
              id={id}
              role="tab"
              tabIndex={id === section ? 0 : -1}
              aria-selected={id === section}
              aria-controls={"panel-" + id}
              onKeyDown={(e) => move(e, i)}
              onClick={() => select(id, "pushState")}
              className={
                focus +
                " min-h-14 min-w-0 scroll-mt-20 border-b-4 px-2 py-3 text-xs font-semibold sm:px-6 sm:text-base " +
                (id === section
                  ? "border-aqua text-navy"
                  : "border-transparent text-slate-600 hover:text-navy")
              }
            >
              {label}
              {searching && (
                <span className="ml-1 tabular-nums">
                  ({results[id].length})
                </span>
              )}
            </button>
          ))}
        </div>
        <p
          role="status"
          aria-live="polite"
          className={searching ? "mb-4 text-sm text-slate-700" : "sr-only"}
        >
          {searching &&
            (total === 0
              ? "No encontramos resultados para «" + query.trim() + "»."
              : (total === 1 ? "1 resultado" : total + " resultados") +
                " para «" +
                query.trim() +
                "».")}
        </p>
        {sections.map(({ id }) => (
          <div
            key={id}
            id={"panel-" + id}
            role="tabpanel"
            aria-labelledby={id}
            hidden={id !== section}
            tabIndex={0}
            className="focus-visible:outline-navy"
          >
            {id === section &&
              (!count ? (
                <div className="border-l-4 border-aqua bg-paper p-5">
                  <p>
                    {total
                      ? "Esta sección no tiene coincidencias. Elegí otra pestaña o probá con otra palabra."
                      : "Probá con el nombre de un trámite o una palabra más corta."}
                  </p>
                  <button
                    type="button"
                    onClick={clear}
                    className={
                      focus + " mt-2 min-h-10 font-semibold text-blue underline"
                    }
                  >
                    Limpiar búsqueda
                  </button>
                </div>
              ) : id === "guias" ? (
                <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {results.guias.map(({ guide, style }) =>
                    style.kind === "cv" ? (
                      <Link
                        key={guide.href}
                        href={guide.href}
                        className={
                          focus +
                          " group flex min-h-30 items-center gap-3 border border-line border-b-[6px] border-b-[#66afab] bg-white p-5 text-navy shadow-sm hover:bg-paper"
                        }
                      >
                        <HelpArt kind="cv" className="w-14 shrink-0" />
                        <span>
                          <strong className="block">{guide.title}</strong>
                          <span className="mt-1 block text-sm text-blue underline">
                            {guide.action}
                          </span>
                        </span>
                        <ArrowRight
                          size={16}
                          aria-hidden
                          className="ml-auto shrink-0"
                        />
                      </Link>
                    ) : (
                      <GuideCard
                        key={guide.title}
                        guide={guide}
                        style={style}
                      />
                    ),
                  )}
                </div>
              ) : id === "preguntas" ? (
                <div className="max-w-4xl divide-y divide-line border-y border-line">
                  {results.preguntas.map(([q, a]) => (
                    <details key={q} className="group">
                      <summary
                        className={
                          focus +
                          " flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold [&::-webkit-details-marker]:hidden"
                        }
                      >
                        {q}
                        <ChevronDown
                          size={18}
                          aria-hidden
                          className="shrink-0 group-open:rotate-180"
                        />
                      </summary>
                      <p className="max-w-prose pb-4 leading-relaxed text-ink">
                        {a}
                      </p>
                    </details>
                  ))}
                </div>
              ) : (
                <dl className="grid gap-x-8 gap-y-4 md:grid-cols-2">
                  {results.glosario.map(([term, definition]) => (
                    <div
                      key={term}
                      className="border-l-4 border-aqua bg-paper px-4 py-3"
                    >
                      <dt className="font-bold">{term}</dt>
                      <dd className="mt-1 leading-relaxed text-ink">
                        {definition}
                      </dd>
                    </div>
                  ))}
                </dl>
              ))}
          </div>
        ))}
      </div>
    </section>
  );
}
