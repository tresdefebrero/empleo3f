import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AdminTable } from "@/app/admin/AdminTable";
import { cell } from "@/app/admin/styles";
import { adminCookie, browserSessionInventory } from "@/lib/admin-auth";

const timestamp = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Argentina/Buenos_Aires",
});
function Moment({ value }: { value: number }) {
  return (
    <time
      className="whitespace-nowrap"
      dateTime={new Date(value).toISOString()}
    >
      {timestamp.format(value)}
    </time>
  );
}

export default async function SessionsTable() {
  const inventory = browserSessionInventory(
    (await cookies()).get(adminCookie)?.value,
  );
  if (!inventory) redirect("/admin/login");
  return (
    <section aria-labelledby="perfil-sesiones" className="min-w-0">
      <h2 id="perfil-sesiones" className="text-xl font-semibold text-navy">
        Sesiones de navegador
      </h2>
      <p className="my-3 text-sm text-slate-700">
        {inventory.lastLogin && (
          <>
            Último inicio de sesión: <Moment value={inventory.lastLogin} />
            .{" "}
          </>
        )}
        Horarios de Argentina.
      </p>
      <AdminTable label="Sesiones activas de tu cuenta">
        <caption className="sr-only">Sesiones activas de tu cuenta</caption>
        <thead className="bg-navy text-white">
          <tr>
            {[
              "Dispositivo",
              "Inicio de sesión",
              "Última actividad",
              "Vencimiento",
              "Dirección IP",
              "Ubicación",
            ].map((title) => (
              <th key={title} scope="col" className={cell}>
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {inventory.sessions.map((s, i) => (
            <tr key={i}>
              <th scope="row" className={cell}>
                <span className="block">{s.device}</span>
                {s.current && (
                  <span className="inline-flex rounded-full bg-mint px-2 py-1 text-xs font-semibold text-navy">
                    Esta sesión
                  </span>
                )}
              </th>
              <td className={cell}>
                <Moment value={s.loginAt} />
              </td>
              <td className={cell}>
                <Moment value={s.lastSeen} />
              </td>
              <td className={cell}>
                <Moment value={s.expires} />
              </td>
              <td className={cell + " break-words"}>
                {s.ip || "Sin informar"}
              </td>
              <td className={cell}>{s.location || "Sin informar"}</td>
            </tr>
          ))}
        </tbody>
      </AdminTable>
    </section>
  );
}
