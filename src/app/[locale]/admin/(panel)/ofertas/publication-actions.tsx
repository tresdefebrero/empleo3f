"use client";
import type { Publication } from "@/types/offers/contracts";
import { Label } from "@/components/ui/Label";
import { Paragraph } from "@/components/ui/Typography";
import { Button, ChoiceInput } from "@/components/ui/Controls";

import { useErrorNotice } from "@/hooks/feedback/useErrorNotice";
import { useActionState } from "react";
import { Archive, ArchiveRestore, EyeOff } from "@/assets/icons";

import { Form } from "@/components/ui/FormLayout";
import { changePublication, removeJob } from "../../actions";

export function PublicationActions({
  id,
  revision,
  publication,
}: {
  id: string;
  revision: number;
  publication: Publication;
}) {
  const [error, action, pending] = useActionState(
    useErrorNotice(changePublication),
    "",
  );
  return (
    <Form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="revision" value={revision} />
      {publication === "archived" ? (
        <>
          <input type="hidden" name="from" value="archive" />
          <Button
            variant="secondary"
            name="publication"
            value="draft"
            disabled={pending}
          >
            <ArchiveRestore size={16} aria-hidden />
            Restaurar como borrador
          </Button>
        </>
      ) : (
        <>
          {publication === "published" && (
            <Button
              variant="secondary"
              name="publication"
              value="draft"
              disabled={pending}
            >
              <EyeOff size={16} aria-hidden />
              Retirar publicación
            </Button>
          )}
          <Button
            variant="secondary"
            name="publication"
            value="archived"
            disabled={pending}
          >
            <Archive size={16} aria-hidden />
            Archivar
          </Button>
        </>
      )}
      {error && (
        <Paragraph role="alert" variant="error" className="w-full">
          {error}
        </Paragraph>
      )}
    </Form>
  );
}
export function DeleteOffer({
  id,
  revision,
}: {
  id: string;
  revision: number;
}) {
  const [error, action, pending] = useActionState(
    useErrorNotice(removeJob),
    "",
  );
  return (
    <details className="mt-8 border-t border-line pt-4 text-sm">
      <summary className="w-fit cursor-pointer text-slate-700 underline">
        Eliminar definitivamente esta oferta
      </summary>
      <Form action={action} className="mt-3 grid justify-items-start gap-3">
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="revision" value={revision} />
        <Label variant="choice">
          <ChoiceInput required name="confirmar" value="si" />
          Confirmo la eliminación definitiva de la oferta. Las postulaciones
          recibidas se conservarán.
        </Label>
        <Button
          variant="custom"
          className="rounded-lg border border-red-700 px-3 py-2 font-semibold text-red-800"
          disabled={pending}
        >
          Eliminar oferta
        </Button>
        {error && (
          <Paragraph role="alert" className="text-red-800">
            {error}
          </Paragraph>
        )}
      </Form>
    </details>
  );
}
