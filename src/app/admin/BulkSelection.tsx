"use client";
import { Paragraph } from "@/components/ui/Typography";
import { TableCell, TableHeader } from "@/components/ui/DataTable";
import { Button, ChoiceInput } from "@/components/ui/Controls";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { notifyAdmin } from "./AdminToast";
import { batchNotice } from "@/lib/admin-notices";
import { useRouter } from "next/navigation";
import { Archive, ArchiveRestore, Check, Eye, EyeOff, X } from "@/assets/icons";
import { ActionTooltip } from "@/components/ui/ActionTooltip";
import { SelectInput } from "@/components/ui/ApplicationInputs";
import { bulkAdminAction } from "./bulk-actions";

type Entry = { id: string; revision?: number };
type Kind = "offers" | "proposals";
type Selection = {
  checked: ReadonlyMap<string, Entry>;
  all: Entry[];
  busy: boolean;
  toggle: (entry: Entry) => void;
  toggleAll: () => void;
};
const Context = createContext<Selection | null>(null);
function useSelection() {
  const state = useContext(Context);
  if (!state) throw new Error("Falta el contexto de selección");
  return state;
}
const iconButton =
  "inline-flex size-10 items-center justify-center rounded-md border border-line bg-white text-navy hover:bg-paper disabled:opacity-50";

export function BulkSelection({
  kind,
  entries,
  archived = false,
  reviewable = true,
  children,
}: {
  kind: Kind;
  entries: Entry[];
  archived?: boolean;
  reviewable?: boolean;
  children: ReactNode;
}) {
  const [checked, setChecked] = useState<Map<string, Entry>>(new Map());
  const [intent, setIntent] = useState<{
    action: string;
    label: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const router = useRouter();
  const size = checked.size;
  const offers = kind === "offers";
  const noun = offers ? "oferta" : "propuesta";
  const countLabel =
    size + " " + noun + (size === 1 ? " seleccionada" : "s seleccionadas");
  function toggle(entry: Entry) {
    if (lock.current) return;
    setIntent(null);

    setChecked((prev) => {
      const next = new Map(prev);
      if (next.has(entry.id)) next.delete(entry.id);
      else next.set(entry.id, entry);
      return next;
    });
  }
  const allSelected =
    entries.length > 0 && entries.every((entry) => checked.has(entry.id));
  function toggleAll() {
    if (lock.current) return;
    setIntent(null);

    setChecked(
      allSelected
        ? new Map()
        : new Map(
            entries.map((entry) => [entry.id, checked.get(entry.id) ?? entry]),
          ),
    );
  }
  async function apply() {
    if (!intent || !size || lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      const result = await bulkAdminAction(kind, intent.action, [
        ...checked.values(),
      ]);
      if (result.error) {
        notifyAdmin({ tone: "error", message: result.error });
        return;
      }
      setChecked(new Map());
      notifyAdmin(
        batchNotice(kind, intent.action, result.changed, result.skipped),
      );
      router.refresh();
    } catch {
      notifyAdmin({
        tone: "error",
        message:
          "No se pudo confirmar la operación. Actualizá el listado antes de volver a intentarlo.",
      });
    } finally {
      lock.current = false;
      setBusy(false);
      setIntent(null);
    }
  }
  const buttons = offers
    ? archived
      ? [
          {
            action: "restore",
            label: "Restaurar como borrador",
            Icon: ArchiveRestore,
          },
        ]
      : [
          { action: "publish", label: "Publicar", Icon: Eye },
          { action: "unpublish", label: "Retirar publicación", Icon: EyeOff },
          { action: "archive", label: "Archivar", Icon: Archive },
        ]
    : reviewable
      ? [
          { action: "approve", label: "Aprobar", Icon: Check },
          { action: "reject", label: "Rechazar", Icon: X },
        ]
      : [];
  const states = [
    { value: "", label: "Elegí un estado" },
    { value: "open", label: "Abierta a postulaciones" },
    { value: "close", label: "Cerrada" },
    { value: "unverified", label: "Sin verificar" },
  ];
  return (
    <Context.Provider
      value={{ checked, all: entries, busy, toggle, toggleAll }}
    >
      <Paragraph variant="muted" className="mb-2">
        La casilla del encabezado selecciona todos los resultados del filtro,
        incluso en otras páginas. Cambiar los filtros inicia una nueva
        selección.
      </Paragraph>
      {size > 0 && (
        <section
          aria-label="Acciones sobre la selección"
          className="mb-3 rounded-lg border border-line bg-mint p-3"
        >
          <div className="flex flex-wrap items-center gap-3">
            <strong aria-live="polite">{countLabel}</strong>
            {buttons.map(({ action, label, Icon }) => (
              <ActionTooltip key={action} label={label}>
                <Button
                  variant="custom"
                  type="button"
                  disabled={busy}
                  className={iconButton}
                  onClick={() => setIntent({ action, label })}
                >
                  <Icon size={17} aria-hidden />
                </Button>
              </ActionTooltip>
            ))}
            {offers && !archived && (
              <SelectInput
                label="Cambiar estado"
                options={states}
                value={
                  intent && states.some((s) => s.value === intent.action)
                    ? intent.action
                    : ""
                }
                disabled={busy}
                onChange={(value) => {
                  const state = states.find((s) => s.value === value);
                  setIntent(
                    state && value
                      ? {
                          action: value,
                          label: "Cambiar estado a «" + state.label + "»",
                        }
                      : null,
                  );
                }}
              />
            )}
            {!offers && !reviewable && (
              <span className="text-sm">
                Estas propuestas ya fueron revisadas.
              </span>
            )}
            <Button
              variant="custom"
              type="button"
              className="ml-auto text-sm font-semibold underline"
              disabled={busy}
              onClick={() => {
                setChecked(new Map());
                setIntent(null);
              }}
            >
              Limpiar selección
            </Button>
          </div>
          {intent && (
            <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-line pt-3">
              <span>
                {intent.label} · {countLabel}
              </span>
              <Button
                variant="custom"
                type="button"
                className="rounded-md bg-navy px-4 py-2 font-semibold text-white"
                disabled={busy}
                onClick={apply}
              >
                {busy ? "Aplicando…" : "Confirmar"}
              </Button>
              <Button
                variant="custom"
                type="button"
                className="underline"
                disabled={busy}
                onClick={() => setIntent(null)}
              >
                Cancelar
              </Button>
            </div>
          )}
        </section>
      )}
      {children}
    </Context.Provider>
  );
}

export function BulkHeader() {
  const { all, checked, toggleAll, busy } = useSelection();
  const ref = useRef<HTMLInputElement>(null);
  const selected = all.reduce((n, item) => n + Number(checked.has(item.id)), 0);
  useEffect(() => {
    if (ref.current)
      ref.current.indeterminate = selected > 0 && selected < all.length;
  }, [selected, all.length]);
  return (
    <TableHeader scope="col" className="w-10">
      <ChoiceInput
        ref={ref}
        aria-label="Seleccionar todos los resultados del filtro"
        checked={!!all.length && selected === all.length}
        onChange={toggleAll}
        disabled={busy || !all.length}
      />
    </TableHeader>
  );
}

export function BulkCell({ entry, label }: { entry: Entry; label: string }) {
  const { checked, toggle, busy } = useSelection();
  return (
    <TableCell>
      <ChoiceInput
        aria-label={"Seleccionar " + label}
        checked={checked.has(entry.id)}
        disabled={busy}
        onChange={() => toggle(entry)}
      />
    </TableCell>
  );
}
