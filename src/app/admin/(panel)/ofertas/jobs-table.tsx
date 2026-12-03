import { statuses, publicationLabels } from "@/constants/admin/publication";
import { jobSortColumns } from "@/constants/admin/sort";
import { filterFieldClass } from "@/constants/ui/forms";

import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Controls";
import { SortHeader, SortInputs } from "@/app/admin/SortHeader";
import {
  compareTableValues,
  tableSort,
  type SortQuery,
} from "@/lib/admin-sort";
import { BulkCell, BulkHeader, BulkSelection } from "@/app/admin/BulkSelection";
import { SelectInput } from "@/components/ui/ApplicationInputs";
import { FilterSearchForm } from "@/components/ui/FilterSearchForm";
import {
  DataTable,
  TableCell,
  TableHeader,
  TableCaption,
  TableHead,
  TableRow,
  TableEmptyRow,
} from "@/components/ui/DataTable";

import { Toolbar } from "@/components/ui/FormLayout";

import { listAdminJobs } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-session";

import { PublicationActions } from "./publication-actions";

import { Archive } from "@/assets/icons";

import { ApplicantsProvider, ApplicantCount } from "./applicants-dialog";

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
export type JobsQuery = SortQuery & {
  q?: string;
  estado?: string;
  publicacion?: string;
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
      <Toolbar>
        <Heading as="h1" variant="page">
          {archived ? "Archivo de ofertas" : "Ofertas"}
        </Heading>
        {archived ? (
          <Link navigation="next" variant="secondary" href="/admin/ofertas">
            Volver a ofertas
          </Link>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Link
              navigation="next"
              variant="secondary"
              href="/admin/ofertas/archivo"
            >
              <Archive size={16} aria-hidden />
              Archivo
            </Link>
            <Link
              navigation="next"
              variant="primary"
              href="/admin/ofertas/nueva"
            >
              Crear oferta
            </Link>
          </div>
        )}
      </Toolbar>
      {archived && (
        <Paragraph className="mt-4 text-sm">
          Al restaurar una oferta, vuelve a la lista de ofertas como borrador.
        </Paragraph>
      )}
      <FilterSearchForm
        action={base}
        initialQuery={q}
        label="Buscar oferta"
        placeholder="Puesto o localidad"
      >
        {sort.orden && <SortInputs sort={sort} />}
        <SelectInput
          className={filterFieldClass}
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
          <SelectInput
            className={filterFieldClass}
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
        <Button>Buscar</Button>
        <Link
          navigation="next"
          variant="inline"
          className="py-[0.6rem]"
          href={base}
        >
          Limpiar
        </Link>
      </FilterSearchForm>
      <BulkSelection
        kind="offers"
        key={JSON.stringify([base, query, estado, publicacion])}
        archived={archived}
        entries={jobs.map(({ id, revision }) => ({ id, revision }))}
      >
        <DataTable label="Tabla de ofertas">
          <TableCaption>
            {jobs.length} {jobs.length === 1 ? "oferta" : "ofertas"}
          </TableCaption>
          <TableHead>
            <TableRow>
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
              <TableHeader className="whitespace-nowrap" scope="col">
                Acciones
              </TableHeader>
            </TableRow>
          </TableHead>
          <tbody>
            {jobs.map((job) => (
              <TableRow key={job.id}>
                <BulkCell
                  entry={{ id: job.id, revision: job.revision }}
                  label={job.title}
                />
                <TableHeader className="font-semibold" scope="row">
                  {job.title}
                </TableHeader>
                <TableCell>{job.location}</TableCell>
                <TableCell>{statuses[job.status]}</TableCell>
                <TableCell>{publicationLabels[job.publication]}</TableCell>
                <TableCell>
                  <ApplicantCount
                    job={{ id: job.id, title: job.title, archived }}
                    count={job.applicationCount}
                  />
                </TableCell>
                <TableCell>
                  <Link
                    navigation="next"
                    variant="inline"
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
                </TableCell>
              </TableRow>
            ))}
            {jobs.length === 0 && (
              <TableEmptyRow columns={7}>
                {" "}
                {archived
                  ? "No se encontraron ofertas archivadas."
                  : "No se encontraron ofertas para esta búsqueda."}
              </TableEmptyRow>
            )}
          </tbody>
        </DataTable>
      </BulkSelection>
    </ApplicantsProvider>
  );
}
