import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";

import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-session";
import { db } from "@/lib/db";
import {
  actionName,
  auditDate,
  entityNames,
  historyDetail,
} from "@/lib/audit-history";
import { DataTable, TableCell, TableHeader } from "@/components/ui/DataTable";

const fields: Record<string, string> = {
  id: "ID",
  title: "Título",
  description: "Descripción",
  location: "Ubicación",
  source: "Huella del origen",
  source_url: "Huella del enlace de origen",
  has_note: "Tiene nota de revisión",
  status: "Estado",
  publication: "Publicación",
  revision: "Revisión",
  fields: "Campos de postulación",
  created_at: "Fecha de creación",
  reviewed_at: "Fecha de revisión",
  dismissed_at: "Fecha de descarte",
  frequency: "Frecuencia",
  job_id: "ID de oferta",
  application_id: "ID de postulación",
  review_note: "Nota de revisión",
  kind: "Tipo",
  job_key: "Referencia de la oferta",
};
function display(value: unknown, field?: string) {
  if (value === undefined) return "—";
  if (value === null || value === "") return "Sin valor";
  if (field === "has_note") return value ? "Sí" : "No";
  if (field === "fields" && typeof value === "string" && value.startsWith("[")) {
    try {
      const entries = JSON.parse(value) as {label:string;type:string;required:boolean;options?:string[]}[];
      return entries.map(entry=>[entry.label, entry.type, entry.required?"Obligatorio":"Opcional",entry.options?.join(", ")].filter(Boolean).join(" · ")).join("\n") || "Sin campos";
    } catch { return value; }
  }
  if (typeof value === "boolean") return value ? "Sí" : "No";
  if (
    typeof value === "string" &&
    ["publication", "frequency", "status", "kind"].includes(field ?? "")
  ) {
    const labels: Record<string, string> = {
      draft: "Borrador",
      published: "Publicada",
      archived: "Archivada",
      daily: "Diaria",
      weekly: "Semanal",
      open: "Abierta",
      closed: "Cerrada",
      unverified: "Sin verificar",
      pending: "Pendiente",
      approved: "Aprobada",
      rejected: "Rechazada",
      empleo: "Oferta de empleo",
      habilidad: "Habilidad",
    };
    return labels[value] ?? value;
  }
  return typeof value === "object"
    ? JSON.stringify(value, null, 2)
    : String(value);
}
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
      <Link navigation="next" href="/admin/historial" variant="inline">
        Volver al historial
      </Link>
      <Heading as="h1" variant="page">{actionName(data.action)}</Heading>
      <Paragraph className="mb-5">
        {data.actor} · {auditDate(data.fecha)} (Argentina) · {data.total}{" "}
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
            <section
              key={row.id}
              className="rounded-lg border border-line bg-white p-4"
            >
              <Heading as="h2" className="mb-3 break-words font-semibold">
                {entityNames[row.entity] ?? row.entity} · {row.record}
              </Heading>
              {keys.length ? (
                <DataTable label="Comparación de valores">
                  <thead className="bg-navy text-white">
                    <tr>
                      {["Campo", "Antes", "Después"].map((s) => (
                        <TableHeader scope="col" key={s}>
                          {s}
                        </TableHeader>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {keys.map((k) => (
                      <tr key={k}>
                        <TableHeader scope="row">
                          {fields[k] ?? k}
                        </TableHeader>
                        {[row.before, row.after].map((snap, i) => (
                          <TableCell
                            key={i}
                            className="max-w-prose whitespace-pre-wrap [overflow-wrap:anywhere]"
                          >
                            {display(snap?.[k], k)}
                          </TableCell>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </DataTable>
              ) : (
                <Paragraph variant="muted">
                  Sin cambios en los datos del registro.
                </Paragraph>
              )}
              {(row.before || row.after) && (
                <details className="mt-4">
                  <summary className="cursor-pointer font-semibold text-navy">
                    Ver todos los campos registrados
                  </summary>
                  <div className="mt-3 grid gap-4 md:grid-cols-2">
                    {[row.before, row.after].map((snap, i) => (
                      <div key={i}>
                        <Heading as="h3" className="font-semibold">
                          {i === 0 ? "Antes" : "Después"}
                        </Heading>
                        <dl>
                          {Object.entries(snap ?? {}).map(([k, v]) => (
                            <div className="py-1" key={k}>
                              <dt className="text-sm text-slate-600">
                                {fields[k] ?? k}
                              </dt>
                              <dd className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                                {display(v, k)}
                              </dd>
                            </div>
                          ))}
                        </dl>
                        {!snap && <Paragraph>El registro no existía.</Paragraph>}
                      </div>
                    ))}
                  </div>
                </details>
              )}
            </section>
          );
        })}
      </div>
      {data.pages > 1 && (
        <nav className="my-5 flex gap-4" aria-label="Páginas de registros">
          {data.page > 1 && (
            <Link navigation="next" variant="inline" href={"?pagina=" + (data.page - 1)}>
              Anterior
            </Link>
          )}
          Página {data.page} de {data.pages}
          {data.page < data.pages && (
            <Link navigation="next" variant="inline" href={"?pagina=" + (data.page + 1)}>
              Siguiente
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
