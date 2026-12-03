import { SortHeader, SortInputs } from "@/app/admin/SortHeader";
import {
  compareTableValues,
  tableSort,
  jobSortColumns,
  type SortQuery,
} from "@/lib/admin-sort";
import { BulkCell, BulkHeader, BulkSelection } from "@/app/admin/BulkSelection";
import { AdminSelect } from "@/app/admin/AdminSelect";
import { AdminSearchForm } from "@/app/admin/AdminSearchForm";
import { AdminTable } from "@/app/admin/AdminTable";
import { link, primary, secondary } from "@/components/municipal-styles";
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
export type JobsQuery = SortQuery & {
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
    orden,
    dir,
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
  const sort = tableSort({ orden, dir }, jobSortColumns, "");
  const sortFilters = { q, estado, publicacion };
  if (sort.orden) {
    const value = (job: (typeof jobs)[number]) =>
      ({
        puesto: job.title,
        ubicacion: job.location,
        estado: statuses[job.status],
        publicacion: publicationLabels[job.publication],
        postulaciones: job.applicationCount,
      })[sort.orden as keyof typeof jobSortColumns];
    jobs.sort((a, b) => compareTableValues(value(a), value(b), sort.dir));
  }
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
        {sort.orden && <SortInputs sort={sort} />}
        <AdminSelect
          className={filterItem}
          label="Estado de la convocatoria"
          name="estado"
          defaultValue={estado}
          options={[
            { value: "", label: "Todos" },
            ...Object.entries(statuses).map(([value, label]) => ({
              value,
              label,
            })),
          ]}
        />
        {!archived && (
          <AdminSelect
            className={filterItem}
            label="Publicación"
            name="publicacion"
            defaultValue={publicacion}
            options={[
              { value: "", label: "Todas" },
              { value: "draft", label: "Borrador" },
              { value: "published", label: "Publicada" },
            ]}
          />
        )}
        <button className={primary}>Buscar</button>
        <Link className={`${link} py-[0.6rem]`} href={base}>
          Limpiar
        </Link>
      </AdminSearchForm>
      <BulkSelection
        kind="offers"
        key={JSON.stringify([base, query, estado, publicacion])}
        archived={archived}
        entries={jobs.map(({ id, revision }) => ({ id, revision }))}
      >
        <AdminTable label="Tabla de ofertas">
          <caption className={caption}>
            {jobs.length} {jobs.length === 1 ? "oferta" : "ofertas"}
          </caption>
          <thead className="bg-navy text-white">
            <tr>
              <BulkHeader />
              {[
                ["puesto", "Puesto"],
                ["ubicacion", "Ubicación"],
                ["estado", "Estado de la convocatoria"],
                ["publicacion", "Publicación"],
                ["postulaciones", "Postulaciones"],
              ].map(([column, label]) => (
                <SortHeader
                  key={column}
                  column={column}
                  label={label}
                  sort={sort}
                  firstDirection={column === "postulaciones" ? "desc" : "asc"}
                  base={base}
                  filters={sortFilters}
                />
              ))}
              <th className={`${cell} whitespace-nowrap`} scope="col">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <BulkCell
                  entry={{ id: job.id, revision: job.revision }}
                  label={job.title}
                />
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
                <td className={cell} colSpan={7}>
                  {archived
                    ? "No se encontraron ofertas archivadas."
                    : "No se encontraron ofertas para esta búsqueda."}
                </td>
              </tr>
            )}
          </tbody>
        </AdminTable>
      </BulkSelection>
    </ApplicantsProvider>
  );
}
