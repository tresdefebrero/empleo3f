import { control, label, link, primary } from "@/components/municipal-styles";
import {
  caption,
  cell,
  filters,
  filterItem,
  table,
  tableFrame,
  title,
  toolbar,
} from "@/app/admin/styles";
import Link from "next/link";
import { listJobs } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-session";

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
export default async function AdminJobs({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; estado?: string }>;
}) {
  await requireAdmin();
  const { q = "", estado = "" } = await searchParams;
  const query = normalize(q.trim());
  const jobs = listJobs().filter(
    (job) =>
      (!estado || job.status === estado) &&
      normalize([job.title, job.location, job.id].join(" ")).includes(query),
  );
  return (
    <>
      <div className={toolbar}>
        <h1 className={title}>Ofertas</h1>
        <Link className={primary} href="/admin/ofertas/nueva">
          Crear oferta
        </Link>
      </div>
      <form className={filters} action="/admin/ofertas">
        <label className={`${label} ${filterItem}`}>
          Buscar oferta
          <input
            className={control}
            name="q"
            defaultValue={q}
            placeholder="Puesto o localidad"
          />
        </label>
        <label className={`${label} ${filterItem}`}>
          Estado
          <select className={control} name="estado" defaultValue={estado}>
            <option value="">Todos</option>
            {Object.entries(statuses).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button className={primary}>Buscar</button>
        <Link className={`${link} py-[0.6rem]`} href="/admin/ofertas">
          Limpiar
        </Link>
      </form>
      <div
        className={tableFrame}
        role="region"
        tabIndex={0}
        aria-label="Tabla de ofertas"
      >
        <table className={table}>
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
                Estado
              </th>
              <th className={`${cell} whitespace-nowrap`} scope="col">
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
                <td className={cell}>
                  <Link
                    className={link}
                    href={
                      "/admin/postulaciones?oferta=" +
                      encodeURIComponent(job.id)
                    }
                    aria-label={"Ver postulaciones a " + job.title}
                  >
                    Ver postulaciones
                  </Link>
                </td>
                <td className={cell}>
                  <Link
                    className={link}
                    href={"/admin/ofertas/" + job.id}
                    aria-label={"Editar " + job.title}
                  >
                    Editar
                  </Link>
                </td>
              </tr>
            ))}
            {jobs.length === 0 && (
              <tr>
                <td className={cell} colSpan={5}>
                  No se encontraron ofertas para esta búsqueda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
