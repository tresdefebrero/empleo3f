import { shortArgentinaDateTime } from "@/constants/date-formats";
import { adminCookie } from "@/constants/admin/session";

import { Heading, Paragraph } from "@/components/ui/Typography";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  DataTable,
  TableCell,
  TableHeader,
  TableCaption,
  TableHead,
  TableRow,
} from "@/components/ui/DataTable";

import { browserSessionInventory } from "@/lib/admin-auth";

function Moment({ value }: { value: number }) {
  return (
    <time
      className="whitespace-nowrap"
      dateTime={new Date(value).toISOString()}
    >
      {shortArgentinaDateTime.format(value)}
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
      <Heading as="h2" id="perfil-sesiones" variant="card">
        Sesiones de navegador
      </Heading>
      <Paragraph variant="detail" className="my-3">
        {inventory.lastLogin && (
          <>
            Último inicio de sesión: <Moment value={inventory.lastLogin} />
            .{" "}
          </>
        )}
        Horarios de Argentina.
      </Paragraph>
      <DataTable label="Sesiones activas de tu cuenta">
        <TableCaption hiddenLabel>Sesiones activas de tu cuenta</TableCaption>
        <TableHead>
          <TableRow>
            {[
              "Dispositivo",
              "Inicio de sesión",
              "Última actividad",
              "Vencimiento",
              "Dirección IP",
              "Ubicación",
            ].map((title) => (
              <TableHeader key={title} scope="col">
                {title}
              </TableHeader>
            ))}
          </TableRow>
        </TableHead>
        <tbody>
          {inventory.sessions.map((s, i) => (
            <TableRow key={i}>
              <TableHeader scope="row">
                <span className="block">{s.device}</span>
                {s.current && (
                  <span className="inline-flex rounded-full bg-mint px-2 py-1 text-xs font-semibold text-navy">
                    Esta sesión
                  </span>
                )}
              </TableHeader>
              <TableCell>
                <Moment value={s.loginAt} />
              </TableCell>
              <TableCell>
                <Moment value={s.lastSeen} />
              </TableCell>
              <TableCell>
                <Moment value={s.expires} />
              </TableCell>
              <TableCell className="break-words">
                {s.ip || "Sin informar"}
              </TableCell>
              <TableCell>{s.location || "Sin informar"}</TableCell>
            </TableRow>
          ))}
        </tbody>
      </DataTable>
    </section>
  );
}
