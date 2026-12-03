"use client";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { useBulkCell, useBulkHeader, useBulkSelection } from "@/hooks/tables/useBulkSelection";
import { BulkSelectionProvider } from "@/providers/tables/BulkSelectionProvider";
import { createBulkSelectionStore } from "@/stores/tables/bulk-selection";
import type { BulkCellProps, BulkSelectionProps, SelectionEntry } from "@/types/ui/bulk-selection";
import { ActionTooltip } from "./ActionTooltip";
import { SelectInput } from "./ApplicationInputs";
import { Button, ChoiceInput } from "./Controls";
import { TableCell, TableHeader } from "./DataTable";
import { Paragraph } from "./Typography";

export function BulkSelection<Entry extends SelectionEntry>({
  entries,
  countLabel,
  actions,
  options,
  inactiveMessage,
  onApply,
  children,
}: BulkSelectionProps<Entry>) {
  const t = useTranslations("bulkSelection");
  const [store] = useState(createBulkSelectionStore<Entry>);
  const { size, busy, intent, setIntent, clear, apply } = useBulkSelection(
    store,
    entries,
    onApply,
  );

  return (
    <BulkSelectionProvider store={store} entries={entries}>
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
                  variant="tableAction"
                  type="button"
                  disabled={busy}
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
              onClick={clear}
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
    </BulkSelectionProvider>
  );
}

export function BulkHeader() {
  const t = useTranslations("bulkSelection");
  const { total, size, toggleAll, busy } = useBulkHeader();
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

export function BulkCell({ id, label }: BulkCellProps) {
  const t = useTranslations("bulkSelection");
  const { selected, toggle, busy } = useBulkCell(id);
  return (
    <TableCell>
      <ChoiceInput
        aria-label={t("select", { label })}
        checked={selected}
        disabled={busy}
        onChange={toggle}
      />
    </TableCell>
  );
}
