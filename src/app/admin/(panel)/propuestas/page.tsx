import { TablePagination } from "@/components/ui/TablePagination";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { SortHeader } from "@/app/admin/SortHeader";
import { proposalSortColumns } from "@/constants/admin/sort";
import { statusLabels, typeLabels } from "@/constants/proposals";
import { link } from "@/constants/ui/municipal";
import { tableSort, tableUrl, type SortQuery } from "@/lib/admin-sort";
import { BulkCell, BulkHeader, BulkSelection } from "@/app/admin/BulkSelection";
import {
  DataTable,
  TableCell,
  TableHeader,
  TableCaption,
  TableHead,
  TableRow,
} from "@/components/ui/DataTable";

import { requireAdmin } from "@/lib/admin-session";
import {
  listProposals,
  proposalSelection,
  type ProposalStatus,
} from "@/lib/proposals";

export default async function ProposalList({
  searchParams,
}: {
  searchParams: Promise<SortQuery & { estado?: string; pagina?: string }>;
}) {
  await requireAdmin();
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
      <Heading as="h1" variant="page">
        Propuestas recibidas
      </Heading>
      <nav
        aria-label="Estado de revisión"
        className="my-5 flex flex-wrap gap-4"
      >
        {Object.entries(statusLabels).map(([key, label]) => (
          <Link
            navigation="next"
            key={key}
            href={tableUrl(base, { estado: key }, sort)}
            aria-current={status === key ? "page" : undefined}
            className={status === key ? "font-bold" : link}
          >
            {label}s
          </Link>
        ))}
      </nav>
      <BulkSelection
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
                {[
                  ["propuesta", "Propuesta"],
                  ["tipo", "Tipo"],
                  ["fecha", "Recepción (UTC)"],
                ].map(([column, label]) => (
                  <SortHeader
                    key={column}
                    column={column}
                    label={label}
                    sort={sort}
                    base={base}
                    filters={{ estado: status }}
                  />
                ))}
              </TableRow>
            </TableHead>
            <tbody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <BulkCell entry={{ id: row.id }} label={row.title} />
                  <TableHeader scope="row">
                    <Link
                      navigation="next"
                      variant="inline"
                      href={"/admin/propuestas/" + row.id}
                    >
                      {row.title}
                    </Link>
                  </TableHeader>
                  <TableCell>{typeLabels[row.kind]}</TableCell>
                  <TableCell>{row.created}</TableCell>
                </TableRow>
              ))}
            </tbody>
          </DataTable>
        ) : (
          <Paragraph>Todavía no hay propuestas en este estado.</Paragraph>
        )}
      </BulkSelection>
      <TablePagination
        page={page}
        pages={pages}
        label="Páginas"
        href={(next) => tableUrl(base, { estado: status }, sort, next)}
        navigation="next"
        showCount={false}
        className="my-5"
      />
    </>
  );
}
