"use client";

import { withErrorNotice } from "@/app/admin/AdminToast";
import { useActionState } from "react";
import { Archive, ArchiveRestore, EyeOff } from "lucide-react";
import { secondary } from "@/components/municipal-styles";
import { check, checkLabel } from "@/app/admin/styles";
import type { Publication } from "@/lib/job-model";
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
  const [error, action, pending] = useActionState(withErrorNotice(changePublication), "");
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="revision" value={revision} />
      {publication === "archived" ? (
        <>
          <input type="hidden" name="from" value="archive" />
          <button
            className={secondary}
            name="publication"
            value="draft"
            disabled={pending}
          >
            <ArchiveRestore size={16} aria-hidden />
            Restaurar como borrador
          </button>
        </>
      ) : (
        <>
          {publication === "published" && (
            <button
              className={secondary}
              name="publication"
              value="draft"
              disabled={pending}
            >
              <EyeOff size={16} aria-hidden />
              Retirar publicación
            </button>
          )}
          <button
            className={secondary}
            name="publication"
            value="archived"
            disabled={pending}
          >
            <Archive size={16} aria-hidden />
            Archivar
          </button>
        </>
      )}
      {error && (
        <p role="alert" className="w-full text-sm text-red-800">
          {error}
        </p>
      )}
    </form>
  );
}
export function DeleteOffer({
  id,
  revision,
}: {
  id: string;
  revision: number;
}) {
  const [error, action, pending] = useActionState(withErrorNotice(removeJob), "");
  return (
    <details className="mt-8 border-t border-line pt-4 text-sm">
      <summary className="w-fit cursor-pointer text-slate-700 underline">
        Eliminar definitivamente esta oferta
      </summary>
      <form action={action} className="mt-3 grid justify-items-start gap-3">
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="revision" value={revision} />
        <label className={checkLabel}>
          <input
            className={check}
            required
            type="checkbox"
            name="confirmar"
            value="si"
          />
          Confirmo la eliminación definitiva de la oferta. Las postulaciones
          recibidas se conservarán.
        </label>
        <button
          className="rounded-lg border border-red-700 px-3 py-2 font-semibold text-red-800"
          disabled={pending}
        >
          Eliminar oferta
        </button>
        {error && (
          <p role="alert" className="text-red-800">
            {error}
          </p>
        )}
      </form>
    </details>
  );
}
