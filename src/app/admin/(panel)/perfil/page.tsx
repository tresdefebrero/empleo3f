import Link from "next/link";
import { Cable } from "lucide-react";
import { requireAdmin } from "@/lib/admin-session";
import { listMcpTokens, tokenLifetimeDays } from "@/lib/mcp-tokens";
import { absolute } from "@/lib/seo";
import { title } from "@/app/admin/styles";
import { link } from "@/components/municipal-styles";
import { Credentials } from "./Credentials";
import SessionsTable from "./SessionsTable";

export default async function ProfilePage() {
  const username = await requireAdmin();
  return (
    <>
      <nav aria-label="Ruta de navegación" className="pt-3 text-sm">
        <Link className={link} href="/admin">
          Administración
        </Link>{" "}
        / Mi perfil
      </nav>
      <h1 className={title}>Mi perfil</h1>
      <p className="mb-7">
        Cuenta de administración de <strong>{username}</strong>.
      </p>
      <SessionsTable />
      <section
        id="integraciones"
        aria-labelledby="mcp-title"
        className="my-7 grid gap-5 rounded-xl border border-line bg-white p-5 sm:p-7"
      >
        <h2
          id="mcp-title"
          className="flex items-center gap-3 text-2xl font-bold"
        >
          <Cable aria-hidden />
          Integraciones MCP
        </h2>
        <p className="max-w-3xl">
          Conectá tu asistente al catálogo de ofertas publicadas y a las guías
          de administración. Cada conexión tiene una credencial de lectura que
          vence a los {tokenLifetimeDays} días y que podés revocar desde acá.
        </p>
        <ol className="list-decimal space-y-2 pl-6">
          <li>
            Creá una credencial con el nombre del cliente que vas a conectar.
          </li>
          <li>
            En el cliente, elegí un servidor MCP remoto con transporte HTTP e
            ingresá <code className="break-all">{absolute("/api/mcp")}</code>.
          </li>
          <li>
            Configurá el encabezado{" "}
            <code>Authorization: Bearer &lt;tu token&gt;</code> y consultá las
            herramientas disponibles.
          </li>
        </ol>
        <div className="flex flex-wrap gap-4">
          <Link className={link} href="/admin/conocimiento">
            Consultar las guías del panel
          </Link>
          <a
            className={link}
            href="/api/mcp/docs"
            target="_blank"
            rel="noreferrer"
          >
            Ver documentación de la API (JSON)
          </a>
        </div>
        <Credentials items={listMcpTokens(username)} now={Date.now()} />
      </section>
    </>
  );
}
