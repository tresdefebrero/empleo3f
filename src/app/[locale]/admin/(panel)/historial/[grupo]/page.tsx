import { DateTime } from "@/components/ui/DateTime";
import { Disclosure } from "@/components/ui/Disclosure";
import { Card } from "@/components/ui/Card";
import { historyPath } from "@/constants/admin/routes";

import { TablePagination } from "@/components/ui/TablePagination";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";

import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin-session";
import { db } from "@/database/connection";
import { getAuditPresentation } from "@/lib/admin/audit-presentation";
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
  const { t, label, formatValue } = await getAuditPresentation();
  const before = t("detail.before");
  const after = t("detail.after");
  return (
    <>
      <Link href={historyPath} variant="inline">
        {t("detail.back")}
      </Link>
      <Heading as="h1" variant="page" className="my-6">
        {label("actions", data.action)}
      </Heading>
      <Paragraph className="mb-5">
        {t.rich("detail.summary", {
          actor: data.actor,
          count: data.total,
          date: () => <DateTime value={data.fecha} format="withSeconds" />,
        })}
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
                {t("detail.record", {
                  entity: label("entities", row.entity),
                  id: row.record,
                })}
              </Heading>
              {keys.length ? (
                <DataTable label={t("detail.comparison")}>
                  <TableHead>
                    <TableRow>
                      {[t("detail.field"), before, after].map((s) => (
                        <TableHeader scope="col" key={s}>
                          {s}
                        </TableHeader>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {keys.map((k) => (
                      <TableRow key={k}>
                        <TableHeader scope="row">{label("fields", k)}</TableHeader>
                        {[row.before, row.after].map((snap, i) => (
                          <TableCell
                            key={i}
                            className="max-w-prose whitespace-pre-wrap [overflow-wrap:anywhere]"
                          >
                            {formatValue(snap?.[k], k)}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </DataTable>
              ) : (
                <Paragraph variant="small" tone="muted">
                  {t("detail.noChanges")}
                </Paragraph>
              )}
              {(row.before || row.after) && (
                <Disclosure variant="text" className="mt-4" summary={t("detail.showAll")}>
                  <div className="mt-3 grid gap-4 md:grid-cols-2">
                    {[row.before, row.after].map((snap, i) => (
                      <div key={i}>
                        <Heading as="h3" variant="label">
                          {i === 0 ? before : after}
                        </Heading>
                        <dl>
                          {Object.entries(snap ?? {}).map(([k, v]) => (
                            <div className="py-1" key={k}>
                              <dt className="text-sm text-slate-600">
                                {label("fields", k)}
                              </dt>
                              <dd className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                                {formatValue(v, k)}
                              </dd>
                            </div>
                          ))}
                        </dl>
                        {!snap && (
                          <Paragraph>{t("detail.recordMissing")}</Paragraph>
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
          label={t("detail.pages")}
          href={(next) => "?pagina=" + next}
          className="my-5"
        />
      )}
    </>
  );
}
