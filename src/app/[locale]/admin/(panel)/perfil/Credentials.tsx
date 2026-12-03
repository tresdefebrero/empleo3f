"use client";
import { Form } from "@/components/ui/FormLayout";
import { Label } from "@/components/ui/Label";
import { shortArgentinaDateTime } from "@/constants/date-formats";

import { Paragraph } from "@/components/ui/Typography";
import { Button, Input } from "@/components/ui/Controls";

import { useFormStatus } from "react-dom";
import { useState, useTransition } from "react";
import { Copy, KeyRound, Unplug } from "@/assets/icons";
import {
  DataTable,
  TableCell,
  TableHeader,
  TableHead,
  TableRow,
} from "@/components/ui/DataTable";
import { useTranslations } from "next-intl";
import { useToast } from "@/hooks/feedback/useToast";

import type { McpCredential } from "@/lib/mcp/mcp-tokens";
import { createCredential, revokeCredential } from "./actions";

function CreateButton() {
  const { pending } = useFormStatus();
  return (
    <Button disabled={pending} type="submit">
      <KeyRound size={16} />
      {pending ? "Creando…" : "Crear credencial"}
    </Button>
  );
}
export function Credentials({
  items,
  now,
}: {
  items: McpCredential[];
  now: number;
}) {
  const notify = useToast();
  const t = useTranslations("adminCredentialFeedback");
  const [secret, setSecret] = useState("");
  const [pending, start] = useTransition();
  return (
    <div className="grid gap-5">
      <Form
        className="flex flex-wrap items-end gap-3"
        action={async (form) => {
          try {
            const result = await createCredential(form);
            if ("error" in result && result.error) {
              notify({ tone: "error", message: result.error });
              return;
            }
            if (result.token) {
              setSecret(result.token);
              notify({ tone: "success", message: t("created") });
            }
          } catch {
            notify({ tone: "error", message: t("createFailed") });
          }
        }}
      >
        <Label variant="uppercase">
          Nombre de la conexión
          <Input
            required
            maxLength={80}
            name="label"
            placeholder="Por ejemplo, asistente de la oficina"
          />
        </Label>
        <CreateButton />
      </Form>
      {secret && (
        <div className="rounded-lg border border-line bg-mint p-4">
          <Label variant="uppercase">
            Copiá tu token ahora. Se muestra una sola vez.
            <Input
              className="font-mono"
              readOnly
              value={secret}
              onFocus={(event) => event.target.select()}
            />
          </Label>
          <div className="mt-2 flex flex-wrap gap-3">
            <Button
              variant="secondary"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(secret);
                  notify({ tone: "success", message: t("copied") });
                } catch {
                  notify({
                    tone: "error",
                    message: t("manualCopy"),
                  });
                }
              }}
            >
              <Copy size={16} />
              Copiar
            </Button>
            <Button
              variant="custom"
              className="text-sm underline"
              onClick={() => setSecret("")}
            >
              Ya lo guardé
            </Button>
          </div>
        </div>
      )}
      {items.length > 0 ? (
        <DataTable label="Credenciales MCP">
          <TableHead tone="plain">
            <TableRow>
              {[
                "Conexión",
                "Estado",
                "Creación",
                "Vencimiento",
                "Último uso",
                "Acción",
              ].map((t) => (
                <TableHeader key={t} scope="col">
                  {t}
                </TableHeader>
              ))}
            </TableRow>
          </TableHead>
          <tbody>
            {items.map((item) => {
              const state = item.revoked_at
                ? "Revocada"
                : item.expires_at <= now
                  ? "Vencida"
                  : "Activa";
              return (
                <TableRow key={item.id}>
                  <TableHeader scope="row">{item.label}</TableHeader>
                  <TableCell>{state}</TableCell>
                  <TableCell>
                    {shortArgentinaDateTime.format(item.created_at)}
                  </TableCell>
                  <TableCell>
                    {shortArgentinaDateTime.format(item.expires_at)}
                  </TableCell>
                  <TableCell>
                    {item.last_used_at
                      ? shortArgentinaDateTime.format(item.last_used_at)
                      : "Sin uso"}
                  </TableCell>
                  <TableCell>
                    {state === "Activa" && (
                      <Button
                        variant="custom"
                        disabled={pending}
                        className="inline-flex items-center gap-2 text-red-800 underline"
                        onClick={() => {
                          if (!window.confirm(t("confirmRevoke"))) return;
                          start(async () => {
                            try {
                              const changed = await revokeCredential(item.id);
                              setSecret("");
                              notify({
                                tone: changed ? "success" : "info",
                                message: t(
                                  changed ? "revoked" : "alreadyRevoked",
                                ),
                              });
                            } catch {
                              notify({
                                tone: "error",
                                message: t("revokeFailed"),
                              });
                            }
                          });
                        }}
                      >
                        <Unplug size={16} />
                        Revocar
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </tbody>
        </DataTable>
      ) : (
        <Paragraph variant="muted">
          Todavía no creaste credenciales para conectar un cliente.
        </Paragraph>
      )}
    </div>
  );
}
