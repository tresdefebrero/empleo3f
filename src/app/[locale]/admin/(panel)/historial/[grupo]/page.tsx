import { DateTime } from "@/components/ui/DateTime";
import { Disclosure } from "@/components/ui/Disclosure";
import { Card } from "@/components/ui/Card";
import { fields, entityNames } from "@/constants/admin/history";

import { TablePagination } from "@/components/ui/TablePagination";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";

import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin-session";
import { db } from "@/database/connection";
import { auditActionLabel, formatAuditValue } from "@/lib/admin/audit-presentation";
import { historyDetail } from "@/services/audit/audit-history";
import {
  TableBody,
  DataTable,
  TableCell,
  TableHeader,
  TableHead,
  TableRow,
} from "@/components/ui/DataTable";

export default async function Detail({
  params,
  searchParams,
}: {
  params: Promise<{ grupo: string }>;
  searchParams: Promise<{ pagina?: string }>;
}) {
  await requireAdmin();
  const { grupo } = await params;
  const data = historyDetail(db(), grupo, Number((await searchParams).pagina));
  if (!data) notFound();
  return (
    <>
      <Link href="/admin/historial" variant="inline">
        Volver al historial
      </Link>
      <Heading as="h1" variant="page" className="my-6">
        {auditActionLabel(data.action)}
      </Heading>
      <Paragraph className="mb-5">
        {data.actor} · <DateTime value={data.fecha} format="withSeconds" /> (Argentina) · {data.total}{" "}
        {data.total === 1 ? "registro" : "registros"}
      </Paragraph>
      <div className="space-y-5">
        {data.rows.map((row) => {
          const keys = Array.from(
            new Set([
              ...Object.keys(row.before ?? {}),
              ...Object.keys(row.after ?? {}),
            ]),
          ).filter(
            (k) =>
              JSON.stringify(row.before?.[k]) !==
              JSON.stringify(row.after?.[k]),
          );
          return (
            <Card key={row.id} padding="compact">
              <Heading as="h2" variant="label" className="mb-3 break-words">
                {entityNames[row.entity] ?? row.entity} · {row.record}
              </Heading>
              {keys.length ? (
                <DataTable label="Comparación de valores">
                  <TableHead>
                    <TableRow>
                      {["Campo", "Antes", "Después"].map((s) => (
                        <TableHeader scope="col" key={s}>
                          {s}
                        </TableHeader>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {keys.map((k) => (
                      <TableRow key={k}>
                        <TableHeader scope="row">{fields[k] ?? k}</TableHeader>
                        {[row.before, row.after].map((snap, i) => (
                          <TableCell
                            key={i}
                            className="max-w-prose whitespace-pre-wrap [overflow-wrap:anywhere]"
                          >
                            {formatAuditValue(snap?.[k], k)}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </DataTable>
              ) : (
                <Paragraph variant="small" tone="muted">
                  Sin cambios en los datos del registro.
                </Paragraph>
              )}
              {(row.before || row.after) && (
                <Disclosure variant="text" className="mt-4" summary="Ver todos los campos registrados">
                  <div className="mt-3 grid gap-4 md:grid-cols-2">
                    {[row.before, row.after].map((snap, i) => (
                      <div key={i}>
                        <Heading as="h3" variant="label">
                          {i === 0 ? "Antes" : "Después"}
                        </Heading>
                        <dl>
                          {Object.entries(snap ?? {}).map(([k, v]) => (
                            <div className="py-1" key={k}>
                              <dt className="text-sm text-slate-600">
                                {fields[k] ?? k}
                              </dt>
                              <dd className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                                {formatAuditValue(v, k)}
                              </dd>
                            </div>
                          ))}
                        </dl>
                        {!snap && (
                          <Paragraph>El registro no existía.</Paragraph>
                        )}
                      </div>
                    ))}
                  </div>
                </Disclosure>
              )}
            </Card>
          );
        })}
      </div>
      {data.pages > 1 && (
        <TablePagination
          page={data.page}
          pages={data.pages}
          label="Páginas de registros"
          href={(next) => "?pagina=" + next}
          className="my-5"
        />
      )}
    </>
  );
}
