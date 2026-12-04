import { getTranslations } from "next-intl/server";
import { PanelSummary } from "../PanelSummary";
import { dayMs } from "@/constants/time";
import type { SortQuery } from "@/types/tables/sort";
import { subscriptionsPath as base } from "@/constants/admin/routes";
import { states } from "@/constants/admin/subscriptions";
import { subscriberSortColumns } from "@/constants/admin/sort";

import { TablePagination } from "@/components/ui/TablePagination";
import { Heading } from "@/components/ui/Typography";
import {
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

import { listAdminSubscribers, subscriptionCounts } from "@/services/subscriptions/admin-subscribers";
import { requirePanelAccess } from "@/lib/auth/admin-session";
import { db } from "@/database/connection";
import { readNewsletterFrequency } from "@/services/subscriptions/schedule";
import { FrequencySettings } from "./frequency-form";

const sectorText = (sectors: string[]) =>
  sectors.length ? sectors.join(", ") : "Todos los sectores";

export default async function Subscriptions({
  searchParams,
}: {
  searchParams: Promise<
    SortQuery & { q?: string; estado?: string; pagina?: string }
  >;
}) {
  const access = await requirePanelAccess();
  if (access.mode === "viewer") {
    const t = await getTranslations("viewerSections");
    const settings = await getTranslations("adminSubscriptionSettings");
    const database = db();
    const totals = subscriptionCounts(database);
    const frequency = readNewsletterFrequency(database);
    return <PanelSummary title={t("subscriptions")} entries={[
      { label: t("verified"), value: totals.verified },
      { label: t("pending"), value: totals.pending },
      { label: settings("frequency"), value: settings(`options.${frequency}.label`) },
    ]} />;
  }
  const params = await searchParams;
  const query = params.q || "",
    state =
      params.estado && Object.hasOwn(states, params.estado)
        ? params.estado
        : "";
  const sort = tableSort(params, subscriberSortColumns, "correo");
  const sortFilters = { q: query, estado: state };
  const database = db();
  const { rows, total, page, pages } = listAdminSubscribers(
    database,
    query,
    state,
    Number(params.pagina),
    sort,
  );
  function pageUrl(next: number) {
    return tableUrl(base, sortFilters, sort, next);
  }
  const staleRequestCutoff = Date.now() - dayMs;
  return (
    <>
      <header className="flex items-center justify-between gap-2">
        <Heading as="h1" variant="section" tone="brand" weight="bold">
          Suscripciones
        </Heading>
        <FrequencySettings current={readNewsletterFrequency(database)} />
      </header>
      <FilterSearchForm
        action={base}
        initialQuery={query}
        label="Buscar correo electrónico"
        placeholder="Correo electrónico"
      >
        <TableSortInputs sort={sort} />
        <SelectInput
          variant="filter"
          label="Estado"
          name="estado"
          defaultValue={state}
          options={[
            { value: "", label: "Todos" },
            ...Object.entries(states).map(([value, label]) => ({
              value,
              label,
            })),
          ]}
        />
      </FilterSearchForm>
      <DataTable label="Tabla de suscripciones">
        <TableCaption>
          {total} {total === 1 ? "suscripción" : "suscripciones"}
        </TableCaption>
        <TableHead>
          <TableRow>
            <SortableTableHeaders
              columns={[
                ["correo", "Correo electrónico"],
                ["estado", "Estado"],
                ["activos", "Sectores activos"],
                ["pendientes", "Sectores pendientes de confirmación"],
              ]}
              sort={sort}
              hrefForSort={(next) => tableUrl(base, sortFilters, next)}
            />
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableHeader
                scope="row"
                className="font-semibold [overflow-wrap:anywhere]"
              >
                {row.email}
              </TableHeader>
              <TableCell>
                <span>
                  {row.verified ? "Verificada" : "Pendiente de verificación"}
                </span>
                {row.verified && row.pending && (
                  <span className="mt-1 block text-xs font-semibold text-slate-700">
                    Cambio de sectores pendiente
                  </span>
                )}
              </TableCell>
              <TableCell>
                {row.active === null ? "Sin activar" : sectorText(row.active)}
              </TableCell>
              <TableCell>
                {row.pending === null
                  ? "Sin cambios pendientes"
                  : sectorText(row.pending)}
                {row.pending && row.requestedAt < staleRequestCutoff && (
                  <span className="mt-1 block text-xs text-slate-600">
                    El enlace de confirmación venció.
                  </span>
                )}
              </TableCell>
            </TableRow>
          ))}
          {!rows.length && (
            <TableEmptyRow columns={4}>
              {" "}
              {query || state
                ? "Ninguna suscripción coincide con la búsqueda."
                : "Todavía no hay suscripciones."}
            </TableEmptyRow>
          )}
        </TableBody>
      </DataTable>
      {pages > 1 && (
        <TablePagination
          page={page}
          pages={pages}
          label="Páginas de suscripciones"
          href={pageUrl}
          className="my-4"
        />
      )}
    </>
  );
}
