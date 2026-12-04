import { getTranslations } from "next-intl/server";
import { PanelSummary } from "../PanelSummary";
import { DateTime } from "@/components/ui/DateTime";
import type { SortQuery } from "@/types/tables/sort";
import { historyPath as base } from "@/constants/admin/routes";
import { historyColumns } from "@/constants/admin/history";

import { TablePagination } from "@/components/ui/TablePagination";
import { Link } from "@/components/ui/Link";
import { Heading } from "@/components/ui/Typography";

import { requirePanelAccess } from "@/lib/auth/admin-session";
import { db } from "@/database/connection";
import { getAuditPresentation } from "./audit-presentation";
import { historyList, historyTotals } from "@/services/audit/audit-history";
import { tableSort, tableUrl } from "@/utils/tables/sort";
import { FilterSearchForm } from "@/components/ui/FilterSearchForm";
import { SelectInput } from "@/components/ui/SelectInput";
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
import {
  SortableTableHeaders,
  TableSortInputs,
} from "@/components/ui/SortableTableHeader";

export default async function History({
  searchParams,
}: {
  searchParams: Promise<
    SortQuery & { q?: string; accion?: string; pagina?: string }
  >;
}) {
  const access = await requirePanelAccess();
  if (access.mode === "viewer") {
    const t = await getTranslations("viewerSections");
    const totals = historyTotals(db());
    return <PanelSummary title={t("history")} entries={[
      { label: t("operations"), value: totals.operations },
      { label: t("changes"), value: totals.changes },
    ]} />;
  }
  const { t, label } = await getAuditPresentation();
  const params = await searchParams;
  const filters = { q: params.q ?? "", accion: params.accion ?? "" };
  const sort = tableSort(params, historyColumns, "fecha", "desc");
  const { actions, total, page, pages, rows } = historyList(
    db(),
    filters.accion,
    filters.q,
    Number(params.pagina),
    sort,
  );
  return (
    <>
      <Heading as="h1" variant="page" className="my-6">
        {t("title")}
      </Heading>
      <FilterSearchForm
        action={base}
        initialQuery={filters.q}
        label={t("searchLabel")}
        placeholder={t("searchPlaceholder")}
      >
        <TableSortInputs sort={sort} />
        <SelectInput
          name="accion"
          variant="filter"
          label={t("columns.action")}
          defaultValue={filters.accion}
          options={[
            { value: "", label: t("allActions") },
            ...actions.map((action) => ({
              value: action,
              label: label("actions", action),
            })),
          ]}
        />
      </FilterSearchForm>
      <DataTable label={t("activityTable")}>
        <TableCaption>
          {t("actionsCount", { count: total })}
        </TableCaption>
        <TableHead>
          <TableRow>
            <SortableTableHeaders
              columns={[
                ["fecha", t("columns.date")],
                ["usuario", t("columns.actor")],
                ["accion", t("columns.action")],
                ["filas", t("columns.affected")],
              ]}
              sort={sort}
              hrefForSort={(next) => tableUrl(base, filters, next)}
            />
            <TableHeader scope="col">{t("columns.detail")}</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell>
                <DateTime value={row.fecha} format="withSeconds" />
              </TableCell>
              <TableCell>{row.actor}</TableCell>
              <TableHeader scope="row">{label("actions", row.action)}</TableHeader>
              <TableCell>{row.affected}</TableCell>
              <TableCell>
                <Link
                  href={base + "/" + encodeURIComponent(row.id)}
                  variant="inline"
                >
                  {t("viewRecords")}
                </Link>
              </TableCell>
            </TableRow>
          ))}
          {!rows.length && (
            <TableEmptyRow columns={5}>
              {t("empty")}
            </TableEmptyRow>
          )}
        </TableBody>
      </DataTable>
      <TablePagination
        page={page}
        pages={pages}
        label={t("pages")}
        href={(next) => tableUrl(base, filters, sort, next)}
        className="my-5"
      />
    </>
  );
}
