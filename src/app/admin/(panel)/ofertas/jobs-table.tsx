import { AdminSearchForm } from "@/app/admin/AdminSearchForm";
import { AdminTable } from "@/app/admin/AdminTable";
import {
  control,
  label,
  link,
  primary,
  secondary,
} from "@/components/municipal-styles";
import { caption, cell, filterItem, title, toolbar } from "@/app/admin/styles";
import Link from "next/link";
import { listAdminJobs } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-session";

import { PublicationActions } from "./publication-actions";
import { publicationLabels, feedback } from "./publication-labels";
import { Archive } from "lucide-react";

import { ApplicantsProvider, ApplicantCount } from "./applicants-dialog";

const statuses = {
  open: "Abierta",
  closed: "Cerrada",
  unverified: "Sin verificar",
};
const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
export type JobsQuery = {
  q?: string;
  estado?: string;
  publicacion?: string;
  accion?: string;
  postulaciones?: string;
  app?: string;
};
export async function JobsTable({
  searchParams,
  archived = false,
}: {
  searchParams: Promise<JobsQuery>;
  archived?: boolean;
}) {
  await requireAdmin();
  const {
    q = "",
    estado = "",
    publicacion = "",
    accion = "",
    postulaciones,
    app,
  } = await searchParams;
  const base = archived ? "/admin/ofertas/archivo" : "/admin/ofertas";
  const query = normalize(q.trim());
  const inventory = listAdminJobs();
  const shared = postulaciones
    ? inventory.find((job) => job.id === postulaciones)
    : undefined;
  const initial = shared
    ? {
        job: {
          id: shared.id,
          title: shared.title,
          archived: shared.publication === "archived",
        },
        applicationId: app,
      }
    : null;
  const jobs = inventory.filter(
    (job) =>
      (archived
        ? job.publication === "archived"
        : job.publication !== "archived") &&
      (!publicacion || archived || job.publication === publicacion) &&
      (!estado || job.status === estado) &&
      normalize([job.title, job.location, job.id].join(" ")).includes(query),
  );
  return (
    <ApplicantsProvider
      key={[base, postulaciones, app].join("|")}
      initial={initial}
    >
      <div className={toolbar}>
        <h1 className={title}>{archived ? "Archivo de ofertas" : "Ofertas"}</h1>
        {archived ? (
          <Link className={secondary} href="/admin/ofertas">
            Volver a ofertas
          </Link>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Link className={secondary} href="/admin/ofertas/archivo">
              <Archive size={16} aria-hidden />
              Archivo
            </Link>
            <Link className={primary} href="/admin/ofertas/nueva">
              Crear oferta
            </Link>
          </div>
        )}
      </div>
      {Object.hasOwn(feedback, accion) && (
        <p role="status" className="mt-3 rounded bg-mint p-3">
          {feedback[accion]}
        </p>
      )}
      {archived && (
        <p className="mt-4 text-sm">
          Al restaurar una oferta, vuelve a la lista de ofertas como borrador.
        </p>
      )}
      <AdminSearchForm
        action={base}
        initialQuery={q}
        label="Buscar oferta"
        placeholder="Puesto o localidad"
      >
        <label className={`${label} ${filterItem}`}>
          Estado de la convocatoria
          <select className={control} name="estado" defaultValue={estado}>
            <option value="">Todos</option>
            {Object.entries(statuses).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        {!archived && (
          <label className={label + " " + filterItem}>
            Publicación
            <select
              className={control}
              name="publicacion"
              defaultValue={publicacion}
            >
              <option value="">Todas</option>
              <option value="draft">Borrador</option>
              <option value="published">Publicada</option>
            </select>
          </label>
        )}
        <button className={primary}>Buscar</button>
        <Link className={`${link} py-[0.6rem]`} href={base}>
          Limpiar
        </Link>
      </AdminSearchForm>
      <AdminTable label="Tabla de ofertas">
        <caption className={caption}>
          {jobs.length} {jobs.length === 1 ? "oferta" : "ofertas"}
        </caption>
        <thead className="bg-navy text-white">
          <tr>
            <th className={`${cell} whitespace-nowrap`} scope="col">
              Puesto
            </th>
            <th className={`${cell} whitespace-nowrap`} scope="col">
              Ubicación
            </th>
            <th className={`${cell} whitespace-nowrap`} scope="col">
              Estado de la convocatoria
            </th>
            <th className={`${cell} whitespace-nowrap`} scope="col">
              Publicación
            </th>
            <th className={cell} scope="col">
              Postulaciones
            </th>
            <th className={`${cell} whitespace-nowrap`} scope="col">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id}>
              <th className={`${cell} font-semibold`} scope="row">
                {job.title}
              </th>
              <td className={cell}>{job.location}</td>
              <td className={cell}>{statuses[job.status]}</td>
              <td className={cell}>{publicationLabels[job.publication]}</td>
              <td className={cell}>
                <ApplicantCount
                  job={{ id: job.id, title: job.title, archived }}
                  count={job.applicationCount}
                />
              </td>
              <td className={cell}>
                <Link
                  className={link}
                  href={"/admin/ofertas/" + encodeURIComponent(job.id)}
                  aria-label={(archived ? "Ver " : "Editar ") + job.title}
                >
                  {archived ? "Ver oferta" : "Editar"}
                </Link>
                {archived && (
                  <div className="mt-2">
                    <PublicationActions
                      id={job.id}
                      publication={job.publication}
                      revision={job.revision}
                    />
                  </div>
                )}
              </td>
            </tr>
          ))}
          {jobs.length === 0 && (
            <tr>
              <td className={cell} colSpan={6}>
                {archived
                  ? "No se encontraron ofertas archivadas."
                  : "No se encontraron ofertas para esta búsqueda."}
              </td>
            </tr>
          )}
        </tbody>
      </AdminTable>
    </ApplicantsProvider>
  );
}
