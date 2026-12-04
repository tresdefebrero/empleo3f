"use client";
import type { FilterSearchFormProps } from "@/types/ui/filter-search-form";
import { Form, FormField } from "@/components/ui/FormLayout";
import { Button } from "@/components/ui/Controls";
import { Link } from "@/components/ui/Link";
import { Label } from "@/components/ui/Label";

import { useEffect, useId, useRef } from "react";
import { useRouter } from "@/i18n/navigation";

import { useTranslations } from "next-intl";
import { useDebouncedSearch } from "@/hooks/search/useDebouncedSearch";
import { SearchInput } from "@/components/ui/search";

export function FilterSearchForm({
  action,
  initialQuery,
  label,
  placeholder,
  children,
}: FilterSearchFormProps) {
  const t = useTranslations("controls");
  const router = useRouter(),
    id = useId();
  const form = useRef<HTMLFormElement>(null);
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
    <Form
      variant="filters"
      ref={form}
      action={action}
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
      <FormField variant="filter">
        <Label variant="uppercase" htmlFor={id}>
          {label}
        </Label>
        <div className="relative mt-1.5">
          <SearchInput
            id={id}
            className="pr-10 [&::-webkit-search-cancel-button]:hidden"
            clearLabel={t("clearSearch", { label })}
            name="q"
            placeholder={placeholder}
            search={search}
          />
        </div>
      </FormField>
      {children}
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit">{t("submitSearch")}</Button>
        <Link href={action} variant="inline">{t("resetFilters")}</Link>
      </div>
    </Form>
  );
}
