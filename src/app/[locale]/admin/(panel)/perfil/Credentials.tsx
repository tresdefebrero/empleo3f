"use client";
import type { McpScope } from "@/types/mcp/contracts";
import type { McpCredential } from "@/types/mcp/credentials";
import { Form } from "@/components/ui/FormLayout";
import { SelectInput } from "@/components/ui/SelectInput";
import { Card } from "@/components/ui/Card";
import { Label, StatusLabel } from "@/components/ui/Label";
import { shortArgentinaDateTime } from "@/constants/date-formats";

import { Paragraph } from "@/components/ui/Typography";
import { Button, Input } from "@/components/ui/Controls";

import { useFormStatus } from "react-dom";
import { useState, useTransition } from "react";
import { Copy, KeyRound, Unplug } from "@/assets/icons";
import {
  TableBody,
  DataTable,
  TableCell,
  TableHeader,
  TableHead,
  TableRow,
} from "@/components/ui/DataTable";
import { useTranslations } from "next-intl";
import { useToast } from "@/hooks/feedback/useToast";

import { createCredential, revokeCredential } from "./actions";

function CreateButton() {
  const t = useTranslations("adminCredentialFeedback");
  const { pending } = useFormStatus();
  return (
    <Button disabled={pending} type="submit">
      <KeyRound size={16} />
      {t(pending ? "creating" : "create")}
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
  const [scope, setScope] = useState<McpScope>("read");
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
              setScope("read");
              notify({ tone: "success", message: t("created") });
            }
          } catch {
            notify({ tone: "error", message: t("createFailed") });
          }
        }}
      >
        <Label variant="uppercase">
          {t("connection")}
          <Input
            required
            maxLength={80}
            name="label"
            placeholder={t("connectionExample")}
          />
        </Label>
        <SelectInput
          label={t("scope")}
          name="scope"
          options={[
            { value: "read", label: t("readScope") },
            { value: "admin", label: t("adminScope") },
          ]}
          value={scope}
          onChange={(value) => setScope(value === "admin" ? "admin" : "read")}
          aria-describedby="mcp-scope-description"
          required
        />
        <CreateButton />
        <Paragraph
          id="mcp-scope-description"
          variant="muted"
          className="w-full"
        >
          {t("scopeDescription")}
        </Paragraph>
      </Form>
      {secret && (
        <Card
          as="div"
          variant="plain"
          className="rounded-lg border border-line bg-mint p-4"
        >
          <Label variant="uppercase">
            {t("copyOnce")}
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
              {t("copy")}
            </Button>
            <Button
              variant="custom"
              className="text-sm underline"
              onClick={() => setSecret("")}
            >
              {t("saved")}
            </Button>
          </div>
        </Card>
      )}
      {items.length > 0 ? (
        <DataTable label={t("table")}>
          <TableHead tone="plain">
            <TableRow>
              {(
                [
                  "connection",
                  "scope",
                  "state",
                  "createdAt",
                  "expiresAt",
                  "lastUsedAt",
                  "action",
                ] as const
              ).map((key) => (
                <TableHeader key={key} scope="col">
                  {t(key)}
                </TableHeader>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((item) => {
              const state = item.revoked_at
                ? "revokedState"
                : item.expires_at <= now
                  ? "expiredState"
                  : "activeState";
              return (
                <TableRow key={item.id}>
                  <TableHeader scope="row">{item.label}</TableHeader>
                  <TableCell>
                    {t(item.scope === "admin" ? "adminScope" : "readScope")}
                  </TableCell>
                  <TableCell>
                    <StatusLabel
                      variant={
                        state === "activeState" ? "highlight" : "neutral"
                      }
                    >
                      {t(state)}
                    </StatusLabel>
                  </TableCell>
                  <TableCell>
                    {shortArgentinaDateTime.format(item.created_at)}
                  </TableCell>
                  <TableCell>
                    {shortArgentinaDateTime.format(item.expires_at)}
                  </TableCell>
                  <TableCell>
                    {item.last_used_at
                      ? shortArgentinaDateTime.format(item.last_used_at)
                      : t("unused")}
                  </TableCell>
                  <TableCell>
                    {state === "activeState" && (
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
                        {t("revoke")}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </DataTable>
      ) : (
        <Paragraph variant="muted">{t("empty")}</Paragraph>
      )}
    </div>
  );
}
