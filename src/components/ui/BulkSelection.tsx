"use client";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { iconButton } from "@/constants/ui/bulk-selection";
import {
  BulkSelectionContext,
  type SelectionEntry,
  useBulkSelection,
  useBulkSelectionContext,
} from "@/hooks/tables/useBulkSelection";
import { ActionTooltip } from "./ActionTooltip";
import { SelectInput } from "./ApplicationInputs";
import { Button, ChoiceInput } from "./Controls";
import { TableCell, TableHeader } from "./DataTable";
import { Paragraph } from "./Typography";

export type BulkAction = { value: string; label: string; icon: ReactNode };

export function BulkSelection<Entry extends SelectionEntry>({
  entries,
  countLabel,
  actions,
  options,
  inactiveMessage,
  onApply,
  children,
}: {
  entries: readonly Entry[];
  countLabel: (count: number) => string;
  actions: readonly BulkAction[];
  options?: {
    label: string;
    placeholder: string;
    items: readonly { value: string; label: string; confirmation: string }[];
  };
  inactiveMessage?: string;
  onApply: (value: string, selected: Entry[]) => Promise<boolean>;
  children: ReactNode;
}) {
  const t = useTranslations("bulkSelection");
  const selection = useBulkSelection(entries);
  const size = selection.selected.length;
  const [intent, setIntent] = useState<{ value: string; label: string } | null>(
    null,
  );
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);

  function update(change: () => void) {
    if (lock.current) return;
    setIntent(null);
    change();
  }

  async function apply() {
    if (!intent || !size || lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      if (await onApply(intent.value, selection.selected)) selection.clear();
    } finally {
      lock.current = false;
      setBusy(false);
      setIntent(null);
    }
  }

  return (
    <BulkSelectionContext.Provider
      value={{
        total: entries.length,
        size,
        busy,
        isSelected: selection.isSelected,
        toggle: (id) => update(() => selection.toggle(id)),
        toggleAll: () => update(selection.toggleAll),
      }}
    >
      <Paragraph variant="muted" className="mb-2">
        {t("instructions")}
      </Paragraph>
      {size > 0 && (
        <section
          aria-label={t("actions")}
          className="mb-3 rounded-lg border border-line bg-mint p-3"
        >
          <div className="flex flex-wrap items-center gap-3">
            <strong aria-live="polite">{countLabel(size)}</strong>
            {actions.map(({ value, label, icon }) => (
              <ActionTooltip key={value} label={label}>
                <Button
                  variant="custom"
                  type="button"
                  disabled={busy}
                  className={iconButton}
                  onClick={() => setIntent({ value, label })}
                >
                  {icon}
                </Button>
              </ActionTooltip>
            ))}
            {options && (
              <SelectInput
                label={options.label}
                options={[
                  { value: "", label: options.placeholder },
                  ...options.items,
                ]}
                value={
                  options.items.some(({ value }) => value === intent?.value)
                    ? intent?.value
                    : ""
                }
                disabled={busy}
                onChange={(value) => {
                  const option = options.items.find(
                    (item) => item.value === value,
                  );
                  setIntent(
                    option ? { value, label: option.confirmation } : null,
                  );
                }}
              />
            )}
            {inactiveMessage && (
              <span className="text-sm">{inactiveMessage}</span>
            )}
            <Button
              variant="custom"
              type="button"
              className="ml-auto text-sm font-semibold underline"
              disabled={busy}
              onClick={() => update(selection.clear)}
            >
              {t("clear")}
            </Button>
          </div>
          {intent && (
            <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-line pt-3">
              <span>
                {intent.label} · {countLabel(size)}
              </span>
              <Button type="button" disabled={busy} onClick={apply}>
                {t(busy ? "pending" : "confirm")}
              </Button>
              <Button
                variant="custom"
                type="button"
                className="underline"
                disabled={busy}
                onClick={() => setIntent(null)}
              >
                {t("cancel")}
              </Button>
            </div>
          )}
        </section>
      )}
      {children}
    </BulkSelectionContext.Provider>
  );
}

export function BulkHeader() {
  const t = useTranslations("bulkSelection");
  const { total, size, toggleAll, busy } = useBulkSelectionContext();
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = size > 0 && size < total;
  }, [size, total]);
  return (
    <TableHeader scope="col" className="w-10">
      <ChoiceInput
        ref={ref}
        aria-label={t("selectAll")}
        checked={total > 0 && size === total}
        onChange={toggleAll}
        disabled={busy || !total}
      />
    </TableHeader>
  );
}

export function BulkCell({ id, label }: { id: string; label: string }) {
  const t = useTranslations("bulkSelection");
  const { isSelected, toggle, busy } = useBulkSelectionContext();
  return (
    <TableCell>
      <ChoiceInput
        aria-label={t("select", { label })}
        checked={isSelected(id)}
        disabled={busy}
        onChange={() => toggle(id)}
      />
    </TableCell>
  );
}
