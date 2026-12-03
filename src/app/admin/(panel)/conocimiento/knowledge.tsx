"use client";
import { tabs } from "@/constants/admin/navigation";

import { flipChevron } from "@/assets/animations/svg-motion";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Controls";

import { useEffect, useState } from "react";

import { ArrowRight, ChevronDown, Search } from "@/assets/icons";
import {
  adminFaq,
  adminGlossary,
  matchesGuideText,
  searchAdminGuides,
} from "@/lib/admin-guides";
import { HelpIllustration } from "@/assets/illustrations/HelpIllustration";
import { SearchInput, useDebouncedSearch } from "@/components/ui/search";

type Tab = (typeof tabs)[number][0];
export function AdminKnowledge() {
  const [query, setQuery] = useState(""),
    [tab, setTab] = useState<Tab>("guias"),
    [expanded, setExpanded] = useState("");
  const search = useDebouncedSearch("", setQuery);
  const clearQuery = search.flush;
  useEffect(() => {
    function follow() {
      const id = location.hash.slice(1);
      if (!id) return;
      if (id === "glosario" || id === "preguntas" || id === "guias") {
        setTab(id);
        return;
      }
      clearQuery("");
      setTab("guias");
      setExpanded(id);
      requestAnimationFrame(() =>
        document.getElementById(id)?.scrollIntoView({ block: "start" }),
      );
    }
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, [clearQuery]);
  const guides = searchAdminGuides(query),
    faqs = adminFaq.filter((f) => matchesGuideText(query, f.q + " " + f.a)),
    terms = adminGlossary.filter((g) =>
      matchesGuideText(query, g.term + " " + g.meaning),
    );
  const empty =
    (tab === "guias" ? guides : tab === "preguntas" ? faqs : terms).length ===
    0;
  return (
    <div className="mx-auto max-w-6xl space-y-7 pb-16 text-navy">
      <header className="flex items-center justify-between gap-3 border-b border-line pb-5">
        <div>
          <Heading as="h1" variant="section">
            Base de conocimiento
          </Heading>
          <Paragraph
            variant="detail"
            className="mt-2 max-w-prose  sm:text-base"
          >
            Guías para administrar el portal de empleo. En esta demostración,
            usá datos ficticios al practicar.
          </Paragraph>
        </div>
        <HelpIllustration kind="hero" className="hidden !w-44 sm:block" />
      </header>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          search.flush();
        }}
        className="rounded-xl bg-mint p-4 sm:p-6"
      >
        <label htmlFor="knowledge-query" className="font-semibold">
          ¿Qué necesitás hacer?
        </label>
        <div className="mt-2 flex max-w-2xl">
          <div className="relative grow">
            <Search aria-hidden size={17} className="absolute left-3 top-3.5" />
            <SearchInput
              variant="custom"
              id="knowledge-query"
              clearLabel="Limpiar búsqueda de ayuda"
              search={search}
              placeholder="Buscar por tarea o módulo"
              className="h-11 w-full rounded-l border border-line bg-white pr-10 pl-10 [&::-webkit-search-cancel-button]:hidden"
            />
          </div>
          <Button variant="filled" className="rounded-l-none">
            Buscar
          </Button>
        </div>
      </form>
      <nav
        aria-label="Secciones de ayuda"
        className="flex flex-wrap gap-x-5 border-b border-line"
      >
        {tabs.map(([key, label]) => (
          <Button
            variant="custom"
            key={key}
            aria-pressed={tab === key}
            onClick={() => {
              setTab(key);
              history.replaceState(null, "", "#" + key);
            }}
            className="border-b-4 border-transparent py-2 text-sm font-medium aria-pressed:border-teal-600 aria-pressed:font-bold"
          >
            {label}
          </Button>
        ))}
      </nav>
      {empty && (
        <Paragraph role="status">
          No encontramos resultados en esta sección. Probá con el nombre del
          módulo o buscá en otra sección.
        </Paragraph>
      )}
      {tab === "guias" && (
        <div className="grid items-start gap-3 md:grid-cols-2 xl:grid-cols-3">
          {guides.map((g) => (
            <article
              id={g.slug}
              key={g.slug}
              className="scroll-mt-5 rounded-lg border border-line border-b-4 border-b-teal-600 bg-white shadow-sm"
            >
              <Heading as="h2">
                <Button
                  variant="custom"
                  aria-expanded={expanded === g.slug}
                  aria-controls={"pasos-" + g.slug}
                  onClick={() => setExpanded(expanded === g.slug ? "" : g.slug)}
                  className="flex min-h-24 w-full items-center gap-3 p-3 text-left font-semibold sm:p-4"
                >
                  <HelpIllustration kind={g.art} className="!w-14" />
                  <span>{g.title}</span>
                  <ChevronDown
                    size={16}
                    aria-hidden
                    className={
                      "ml-auto shrink-0 " +
                      (expanded === g.slug ? flipChevron : "")
                    }
                  />
                </Button>
              </Heading>
              <div
                id={"pasos-" + g.slug}
                hidden={expanded !== g.slug}
                className="border-t border-line px-4 pt-3 pb-4 text-sm"
              >
                <Paragraph>{g.summary}</Paragraph>
                <ol className="mt-3 list-decimal space-y-2 pl-5">
                  {g.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
                <Link
                  navigation="next"
                  className="mt-4 inline-flex items-center gap-1 font-semibold underline"
                  href={g.href}
                >
                  Abrir módulo <ArrowRight size={14} aria-hidden />
                </Link>
                {g.slug === "mcp" && (
                  <Link
                    navigation="native"
                    className="ml-3 underline"
                    href="/api/mcp/docs"
                  >
                    Documentación MCP
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
      {tab === "preguntas" && (
        <div className="divide-y divide-line">
          {faqs.map((f) => (
            <details key={f.q} className="bg-white p-4">
              <summary className="cursor-pointer font-semibold">{f.q}</summary>
              <Paragraph className="my-3">{f.a}</Paragraph>
              <Link
                navigation="native"
                href={"#" + f.slug}
                className="font-semibold underline"
                onClick={() => {
                  setExpanded(f.slug);
                  setTab("guias");
                  search.flush("");
                }}
              >
                Ver guía
              </Link>
            </details>
          ))}
        </div>
      )}
      {tab === "glosario" && (
        <dl className="grid gap-4 sm:grid-cols-2">
          {terms.map((g) => (
            <div key={g.term} className="border-t border-line pt-3">
              <dt className="font-semibold">{g.term}</dt>
              <dd className="mt-1 text-sm text-slate-700">{g.meaning}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
