"use client";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { trackAccess } from "./track-access";
import { adminSection } from "@/lib/admin-access-events";
import { useRouter } from "next/navigation";
import { control, label as labelClass } from "@/components/municipal-styles";
import { filters, filterItem } from "./styles";
import { ClearSearch, useDebouncedSearch } from "@/components/ui/search";

export function AdminSearchForm({
  action,
  initialQuery,
  label,
  placeholder,
  children,
}: {
  action: string;
  initialQuery: string;
  label: string;
  placeholder: string;
  children: ReactNode;
}) {
  const router = useRouter(),
    id = useId();
  const form = useRef<HTMLFormElement>(null),
    input = useRef<HTMLInputElement>(null);
  const restoring = useRef(false);
  function restoreFilters(params: URLSearchParams) {
    restoring.current = true;
    try {
      form.current
        ?.querySelectorAll<HTMLSelectElement>("select[name]")
        .forEach((select) => {
          select.value = params.get(select.name) ?? "";
          select.dispatchEvent(new Event("change", { bubbles: true }));
        });
    } finally {
      restoring.current = false;
    }
  }
  const issued = useRef(new Set<string>()),
    last = useRef<string | null>(null);
  const search = useDebouncedSearch(initialQuery, commit);
  function commit(text: string) {
    if (!form.current) return;
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(form.current))
      if (typeof value === "string" && value && key !== "q")
        params.set(key, value);
    if (text.trim()) params.set("q", text.trim());
    const suffix = params.toString(),
      href = suffix ? action + "?" + suffix : action;
    if (last.current === href) return;
    last.current = href;
    if (
      href === window.location.pathname + window.location.search &&
      !issued.current.size
    )
      return;
    issued.current.add(params.get("q") || "");
    const section = adminSection(action);
    if (section) trackAccess({ action: "search.run", id: section });
    router.push(href, { scroll: false });
  }
  const reset = search.reset;
  useEffect(() => {
    // Older server renders may arrive while the user is still editing a later query.
    if (!issued.current.delete(initialQuery)) reset(initialQuery);
  }, [initialQuery, reset]);
  useEffect(() => {
    function restore() {
      issued.current.clear();
      last.current = null;
      const params = new URLSearchParams(window.location.search);
      reset(params.get("q") || "");
      restoreFilters(params);
    }
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [reset]);
  return (
    <form
      ref={form}
      action={action}
      className={filters}
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        search.flush();
      }}
      onChange={(e) => {
        if (!restoring.current && e.target instanceof HTMLSelectElement)
          search.flush();
      }}
      onClick={(e) => {
        const target =
          e.target instanceof Element ? e.target.closest("a") : null;
        if (target?.getAttribute("href") === action) {
          reset("");
          last.current = null;
          issued.current.clear();
          restoreFilters(new URLSearchParams());
        }
      }}
    >
      <div className={filterItem}>
        <label className={labelClass} htmlFor={id}>
          {label}
        </label>
        <div className="relative mt-1.5">
          <input
            ref={input}
            id={id}
            className={
              control + " pr-10 [&::-webkit-search-cancel-button]:hidden"
            }
            type="search"
            name="q"
            placeholder={placeholder}
            value={search.value}
            onChange={(e) => search.change(e.target.value)}
          />
          {search.value && (
            <ClearSearch
              label={"Limpiar búsqueda: " + label}
              onClear={() => {
                search.flush("");
                input.current?.focus();
              }}
            />
          )}
        </div>
      </div>
      {children}
    </form>
  );
}
