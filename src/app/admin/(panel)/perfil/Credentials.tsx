"use client";
import { useFormStatus } from "react-dom";
import { useState, useTransition } from "react";
import { Copy, KeyRound, Unplug } from "lucide-react";
import { AdminTable } from "@/app/admin/AdminTable";
import { notifyAdmin } from "@/app/admin/AdminToast";
import { cell } from "@/app/admin/styles";
import {
  primary,
  secondary,
  control,
  label,
} from "@/components/municipal-styles";
import type { McpCredential } from "@/lib/mcp-tokens";
import { createCredential, revokeCredential } from "./actions";

const formatDate = new Intl.DateTimeFormat("es-AR", {
  timeZone: "America/Argentina/Buenos_Aires",
  dateStyle: "short",
  timeStyle: "short",
});
function CreateButton() {
  const { pending } = useFormStatus();
  return (
    <button className={primary} disabled={pending} type="submit">
      <KeyRound size={16} />
      {pending ? "Creando…" : "Crear credencial"}
    </button>
  );
}
export function Credentials({
  items,
  now,
}: {
  items: McpCredential[];
  now: number;
}) {
  const [secret, setSecret] = useState("");
  const [pending, start] = useTransition();
  return (
    <div className="grid gap-5">
      <form
        className="flex flex-wrap items-end gap-3"
        action={async (form) => {
          const result = await createCredential(form);
          if (!result.token) {
            notifyAdmin({
              tone: "error",
              message: result.error || "Revisá el nombre.",
            });
            return;
          }
          setSecret(result.token);
          notifyAdmin({ tone: "success", message: "Se creó la credencial." });
        }}
      >
        <label className={label}>
          Nombre de la conexión
          <input
            className={control}
            required
            maxLength={80}
            name="label"
            placeholder="Por ejemplo, asistente de la oficina"
          />
        </label>
        <CreateButton />
      </form>
      {secret && (
        <div className="rounded-lg border border-line bg-mint p-4">
          <label className={label}>
            Copiá tu token ahora. Se muestra una sola vez.
            <input
              className={control + " font-mono"}
              readOnly
              value={secret}
              onFocus={(event) => event.target.select()}
            />
          </label>
          <div className="mt-2 flex flex-wrap gap-3">
            <button
              className={secondary}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(secret);
                  notifyAdmin({ tone: "success", message: "Token copiado." });
                } catch {
                  notifyAdmin({
                    tone: "error",
                    message: "Seleccioná el token y copialo manualmente.",
                  });
                }
              }}
            >
              <Copy size={16} />
              Copiar
            </button>
            <button className="text-sm underline" onClick={() => setSecret("")}>
              Ya lo guardé
            </button>
          </div>
        </div>
      )}
      {items.length > 0 ? (
        <AdminTable label="Credenciales MCP">
          <thead>
            <tr>
              {[
                "Conexión",
                "Estado",
                "Creación",
                "Vencimiento",
                "Último uso",
                "Acción",
              ].map((t) => (
                <th key={t} scope="col" className={cell}>
                  {t}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const state = item.revoked_at
                ? "Revocada"
                : item.expires_at <= now
                  ? "Vencida"
                  : "Activa";
              return (
                <tr key={item.id}>
                  <th scope="row" className={cell}>
                    {item.label}
                  </th>
                  <td className={cell}>{state}</td>
                  <td className={cell}>{formatDate.format(item.created_at)}</td>
                  <td className={cell}>{formatDate.format(item.expires_at)}</td>
                  <td className={cell}>
                    {item.last_used_at
                      ? formatDate.format(item.last_used_at)
                      : "Sin uso"}
                  </td>
                  <td className={cell}>
                    {state === "Activa" && (
                      <button
                        disabled={pending}
                        className="inline-flex items-center gap-2 text-red-800 underline"
                        onClick={() => {
                          if (
                            !window.confirm(
                              "¿Revocar esta credencial? El cliente dejará de tener acceso.",
                            )
                          )
                            return;
                          start(async () => {
                            const changed = await revokeCredential(item.id);
                            setSecret("");
                            notifyAdmin({
                              tone: changed ? "success" : "info",
                              message: changed
                                ? "Credencial revocada."
                                : "La credencial ya estaba inactiva.",
                            });
                          });
                        }}
                      >
                        <Unplug size={16} />
                        Revocar
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </AdminTable>
      ) : (
        <p className="text-sm text-slate-600">
          Todavía no creaste credenciales para conectar un cliente.
        </p>
      )}
    </div>
  );
}
