import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-session";
import { db } from "@/lib/db";
import {
  actionName,
  auditDate,
  entityNames,
  historyDetail,
} from "@/lib/audit-history";
import { AdminTable } from "@/app/admin/AdminTable";
import { cell, title } from "@/app/admin/styles";
import { link } from "@/components/municipal-styles";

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
      <Link href="/admin/historial" className={link}>
        Volver al historial
      </Link>
      <h1 className={title}>{actionName(data.action)}</h1>
      <p className="mb-5">
        {data.actor} · {auditDate(data.fecha)} (Argentina) · {data.total}{" "}
        {data.total === 1 ? "registro" : "registros"}
      </p>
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
              <h2 className="mb-3 break-words font-semibold">
                {entityNames[row.entity] ?? row.entity} · {row.record}
              </h2>
              {keys.length ? (
                <AdminTable label="Comparación de valores">
                  <thead className="bg-navy text-white">
                    <tr>
                      {["Campo", "Antes", "Después"].map((s) => (
                        <th scope="col" className={cell} key={s}>
                          {s}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {keys.map((k) => (
                      <tr key={k}>
                        <th scope="row" className={cell}>
                          {fields[k] ?? k}
                        </th>
                        {[row.before, row.after].map((snap, i) => (
                          <td
                            key={i}
                            className={
                              cell +
                              " max-w-prose whitespace-pre-wrap [overflow-wrap:anywhere]"
                            }
                          >
                            {display(snap?.[k], k)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </AdminTable>
              ) : (
                <p className="text-sm text-slate-600">
                  Sin cambios en los datos del registro.
                </p>
              )}
              {(row.before || row.after) && (
                <details className="mt-4">
                  <summary className="cursor-pointer font-semibold text-navy">
                    Ver todos los campos registrados
                  </summary>
                  <div className="mt-3 grid gap-4 md:grid-cols-2">
                    {[row.before, row.after].map((snap, i) => (
                      <div key={i}>
                        <h3 className="font-semibold">
                          {i === 0 ? "Antes" : "Después"}
                        </h3>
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
                        {!snap && <p>El registro no existía.</p>}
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
            <Link className={link} href={"?pagina=" + (data.page - 1)}>
              Anterior
            </Link>
          )}
          Página {data.page} de {data.pages}
          {data.page < data.pages && (
            <Link className={link} href={"?pagina=" + (data.page + 1)}>
              Siguiente
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
