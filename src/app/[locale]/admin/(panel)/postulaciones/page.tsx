import { getTranslations } from "next-intl/server";
import type { SortQuery } from "@/types/tables/sort";
import { applicationSortColumns } from "@/constants/admin/sort";

import { DateTime } from "@/components/ui/DateTime";
import { TablePagination } from "@/components/ui/TablePagination";
import { Link } from "@/components/ui/Link";
import { Heading } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Controls";
import {
  SortableTableHeader,
  SortableTableHeaders,
  TableSortInputs,
} from "@/components/ui/SortableTableHeader";
import { tableSort, tableUrl } from "@/utils/tables/sort";
import { SelectInput } from "@/components/ui/SelectInput";
import { FilterSearchForm } from "@/components/ui/FilterSearchForm";
import {
  TableBody,
  DataTable,
  TableCell,
  TableHeader,
  TableCaption,
  TableHead,
  TableRow,
  TableEmptyRow,
} from "@/components/ui/DataTable";

import { requireAdmin } from "@/lib/auth/admin-session";
import { listAdminApplications } from "@/services/applications/queries";
import { ApplicationReview } from "@/components/applications/ApplicationReview";

export default async function Applications({
  searchParams,
}: {
  searchParams: Promise<
    SortQuery & {
      pagina?: string | string[];
      q?: string | string[];
      oferta?: string | string[];
      estado?: string | string[];
    }
  >;
}) {
  await requireAdmin();
  const t = await getTranslations("adminApplications");
  const raw = await searchParams;
  const q = typeof raw.q === "string" ? raw.q : "",
    oferta = typeof raw.oferta === "string" ? raw.oferta : "",
    pagina = typeof raw.pagina === "string" ? raw.pagina : "";
  const estado =
    raw.estado === "nuevas" || raw.estado === "descartadas" ? raw.estado : "";

  const sort = tableSort(raw, applicationSortColumns, "fecha", "desc");
  const base = "/admin/postulaciones";
  const sortFilters = { q, oferta, estado };
  const hrefForSort = (next: typeof sort) => tableUrl(base, sortFilters, next);
  const { total, page, pages, results, options } = listAdminApplications({
    q,
    estado,
    oferta,
    pagina,
    sort,
  });
  const pageHref = (n: number) => tableUrl(base, sortFilters, sort, n);
  return (
    <>
      <Heading as="h1" variant="page" className="my-6">
        {t("title")}
      </Heading>
      <FilterSearchForm
        action="/admin/postulaciones"
        initialQuery={q}
        label={t("list.findApplicant")}
        placeholder={t("list.searchPlaceholder")}
      >
        <TableSortInputs sort={sort} />
        <SelectInput
          variant="filter"
          label={t("columns.offer")}
          name="oferta"
          defaultValue={oferta}
          options={[
            { value: "", label: t("list.all") },
            ...options.map((o) => ({
              value: String(o.key),
              label: String(o.title),
            })),
          ]}
        />
        <SelectInput
          variant="filter"
          label={t("columns.status")}
          name="estado"
          defaultValue={estado}
          options={[
            { value: "", label: t("list.all") },
            { value: "nuevas", label: t("list.new") },
            { value: "descartadas", label: t("list.dismissed") },
          ]}
        />
        <Button>{t("list.submitSearch")}</Button>
        <Link
          variant="inline"
          className="py-[0.6rem]"
          href="/admin/postulaciones"
        >
          {t("list.resetFilters")}
        </Link>
      </FilterSearchForm>
      <DataTable label={t("list.table")}>
        <TableCaption>
          {t("count", { count: total })}
        </TableCaption>
        <TableHead>
          <TableRow>
            <SortableTableHeaders
              columns={[
                ["postulante", t("columns.applicant")],
                ["oferta", t("columns.offer")],
                ["contacto", t("columns.contact")],
                ["fecha", t("columns.dateUtc")],
              ]}
              sort={sort}
              hrefForSort={hrefForSort}
            />
            <TableHeader className="whitespace-nowrap" scope="col">
              {t("columns.detail")}
            </TableHeader>
            <SortableTableHeader
              column="revision"
              label={t("columns.review")}
              sort={sort}
              hrefForSort={hrefForSort}
            />
          </TableRow>
        </TableHead>
        <TableBody>
          {results.map((row) => (
            <TableRow key={String(row.id)}>
              <TableHeader className="font-semibold" scope="row">
                {String(row.name)}
              </TableHeader>
              <TableCell>{String(row.job_title)}</TableCell>
              <TableCell>
                {String(row.email)}
                {row.phone ? (
                  <>
                    <br />
                    {String(row.phone)}
                  </>
                ) : null}
              </TableCell>
              <TableCell>
                <DateTime value={row.created_at} format="utc" />
              </TableCell>
              <ApplicationReview
                id={String(row.id)}
                name={String(row.name)}
                reviewedAt={row.reviewed_at ? String(row.reviewed_at) : null}
                dismissed={!!row.dismissed_at}
              />
            </TableRow>
          ))}
          {total === 0 && (
            <TableEmptyRow columns={6}>
              {t("list.empty")}
            </TableEmptyRow>
          )}
        </TableBody>
      </DataTable>
      {pages > 1 && (
        <TablePagination
          page={page}
          pages={pages}
          label={t("list.pages")}
          href={pageHref}
          className="mt-4"
        />
      )}
    </>
  );
}
