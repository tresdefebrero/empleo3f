import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { SortHeader } from "@/app/admin/SortHeader";
import {
  tableSort,
  tableUrl,
  proposalSortColumns,
  type SortQuery,
} from "@/lib/admin-sort";
import { BulkCell, BulkHeader, BulkSelection } from "@/app/admin/BulkSelection";
import { DataTable, TableCell, TableHeader, TableCaption } from "@/components/ui/DataTable";

import { requireAdmin } from "@/lib/admin-session";
import {
  listProposals,
  proposalSelection,
  statusLabels,
  typeLabels,
  type ProposalStatus,
} from "@/lib/proposals";

import { link } from "@/components/municipal-styles";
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
      <Heading as="h1" variant="page">Propuestas recibidas</Heading>
      <nav
        aria-label="Estado de revisión"
        className="my-5 flex flex-wrap gap-4"
      >
        {Object.entries(statusLabels).map(([key, label]) => (
          <Link navigation="next"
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
            <thead className="bg-navy text-white">
              <tr>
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
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <BulkCell entry={{ id: row.id }} label={row.title} />
                  <TableHeader scope="row">
                    <Link navigation="next" variant="inline" href={"/admin/propuestas/" + row.id}>
                      {row.title}
                    </Link>
                  </TableHeader>
                  <TableCell>{typeLabels[row.kind]}</TableCell>
                  <TableCell>{row.created}</TableCell>
                </tr>
              ))}
            </tbody>
          </DataTable>
        ) : (
          <Paragraph>Todavía no hay propuestas en este estado.</Paragraph>
        )}
      </BulkSelection>
      <nav aria-label="Páginas" className="my-5 flex flex-wrap gap-5">
        {page > 1 && (
          <Link navigation="next"
            variant="inline"
            href={tableUrl(base, { estado: status }, sort, page - 1)}
          >
            Anterior
          </Link>
        )}
        {page < pages && (
          <Link navigation="next"
            variant="inline"
            href={tableUrl(base, { estado: status }, sort, page + 1)}
          >
            Siguiente
          </Link>
        )}
      </nav>
    </>
  );
}
