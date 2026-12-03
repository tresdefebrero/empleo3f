import Link from "next/link";
import { requireAdmin } from "@/lib/admin-session";
import {
  listProposals,
  statusLabels,
  typeLabels,
  type ProposalStatus,
} from "@/lib/proposals";
import { title, cell, table, tableFrame } from "@/app/admin/styles";
import { link } from "@/components/municipal-styles";
export default async function ProposalList({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string; pagina?: string }>;
}) {
  await requireAdmin();
  const query = await searchParams,
    status = Object.hasOwn(statusLabels, query.estado || "")
      ? (query.estado as ProposalStatus)
      : "pending";
  const { rows, total, page, pages } = listProposals(
    status,
    Number.parseInt(query.pagina || "1", 10) || 1,
  );
  return (
    <>
      <h1 className={title}>Propuestas recibidas</h1>
      <nav
        aria-label="Estado de revisión"
        className="my-5 flex flex-wrap gap-4"
      >
        {Object.entries(statusLabels).map(([key, label]) => (
          <Link
            key={key}
            href={"/admin/propuestas?estado=" + key}
            aria-current={status === key ? "page" : undefined}
            className={status === key ? "font-bold" : link}
          >
            {label}s
          </Link>
        ))}
      </nav>
      {rows.length ? (
        <div className={tableFrame}>
          <table className={table}>
            <caption className="p-3 text-left">
              {total} {total === 1 ? "propuesta" : "propuestas"}
            </caption>
            <thead className="bg-navy text-white">
              <tr>
                {["Propuesta", "Tipo", "Recepción (UTC)"].map((t) => (
                  <th className={cell} scope="col" key={t}>
                    {t}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <th scope="row" className={cell}>
                    <Link className={link} href={"/admin/propuestas/" + row.id}>
                      {row.title}
                    </Link>
                  </th>
                  <td className={cell}>{typeLabels[row.kind]}</td>
                  <td className={cell}>{row.created}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>Todavía no hay propuestas en este estado.</p>
      )}
      <nav aria-label="Páginas" className="my-5 flex flex-wrap gap-5">
        {page > 1 && (
          <Link
            className={link}
            href={"?estado=" + status + "&pagina=" + (page - 1)}
          >
            Anterior
          </Link>
        )}
        {page < pages && (
          <Link
            className={link}
            href={"?estado=" + status + "&pagina=" + (page + 1)}
          >
            Siguiente
          </Link>
        )}
      </nav>
    </>
  );
}
