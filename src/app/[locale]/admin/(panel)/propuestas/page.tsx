import { ViewerProposals } from "./ViewerProposals";
import type { ProposalStatus } from "@/types/proposals/proposals";
import type { SortQuery } from "@/types/tables/sort";
import { TablePagination } from "@/components/ui/TablePagination";
import { Link } from "@/components/ui/Link";
import { TabNavigation } from "@/components/ui/TabNavigation";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { SortableTableHeaders } from "@/components/ui/SortableTableHeader";
import { proposalSortColumns } from "@/constants/admin/sort";
import { getTranslations } from "next-intl/server";
import { statusLabels } from "@/constants/proposals";
import { tableSort, tableUrl } from "@/utils/tables/sort";
import { BulkCell, BulkHeader } from "@/components/ui/BulkSelection";
import { AdminBulkSelection } from "../AdminBulkSelection";
import {
  TableBody,
  DataTable,
  TableCell,
  TableHeader,
  TableCaption,
  TableHead,
  TableRow,
} from "@/components/ui/DataTable";

import { requirePanelAccess } from "@/lib/auth/admin-session";
import { listProposals, proposalSelection } from "@/services/proposals/review";

export default async function ProposalList({
  searchParams,
}: {
  searchParams: Promise<SortQuery & { estado?: string; pagina?: string }>;
}) {
  const access = await requirePanelAccess();
  if (access.mode === "viewer") return <ViewerProposals />;
  const kinds = await getTranslations("adminProposalDetail.kinds");
  const query = await searchParams,
    status = Object.hasOwn(statusLabels, query.estado || "")
      ? (query.estado as ProposalStatus)
      : "pending";
  const sort = tableSort(query, proposalSortColumns, "fecha", "desc");
  const base = "/admin/propuestas";
  const { rows, total, page, pages } = listProposals(
    status,
    Number.parseInt(query.pagina || "1", 10) || 1,
    sort,
  );
  return (
    <>
      <Heading as="h1" variant="page" className="my-6">
        Propuestas recibidas
      </Heading>
      <TabNavigation
        label="Estado de revisión"
        className="my-5"
        current={status}
        items={Object.entries(statusLabels).map(([value, label]) => ({
          value,
          label: label + "s",
          href: tableUrl(base, { estado: value }, sort),
        }))}
      />
      <AdminBulkSelection
        key={status}
        kind="proposals"
        entries={proposalSelection(status)}
        reviewable={status === "pending"}
      >
        {rows.length ? (
          <DataTable label="Tabla de propuestas">
            <TableCaption>
              {total} {total === 1 ? "propuesta" : "propuestas"}
            </TableCaption>
            <TableHead>
              <TableRow>
                <BulkHeader />
                <SortableTableHeaders
                  columns={[
                    ["propuesta", "Propuesta"],
                    ["tipo", "Tipo"],
                    ["fecha", "Recepción (UTC)"],
                  ]}
                  sort={sort}
                  hrefForSort={(next) => tableUrl(base, { estado: status }, next)}
                />
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <BulkCell id={row.id} label={row.title} />
                  <TableHeader scope="row">
                    <Link variant="inline" href={"/admin/propuestas/" + row.id}>
                      {row.title}
                    </Link>
                  </TableHeader>
                  <TableCell>{kinds(row.kind)}</TableCell>
                  <TableCell>{row.created}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </DataTable>
        ) : (
          <Paragraph>Todavía no hay propuestas en este estado.</Paragraph>
        )}
      </AdminBulkSelection>
      <TablePagination
        page={page}
        pages={pages}
        label="Páginas"
        href={(next) => tableUrl(base, { estado: status }, sort, next)}
        showCount={false}
        className="my-5"
      />
    </>
  );
}
