"use client";
import { Disclosure } from "@/components/ui/Disclosure";
import { HiddenInput, Fieldset } from "@/components/ui/FormLayout";
import type { TermProps } from "@/types/offers/editor";
import { Legend, Label } from "@/components/ui/Label";

import { Paragraph } from "@/components/ui/Typography";
import { Button, ChoiceInput, Textarea } from "@/components/ui/Controls";

import { SelectInput } from "@/components/ui/SelectInput";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";

import {
  hasOfferTerm,
  sameOfferTerm,
  toggleOfferTerm,
} from "@/services/offers/editor-details";

export function SingleTerm({
  name,
  title,
  options,
  value,
  onChange,
}: TermProps) {
  const t = useTranslations("adminOfferEditor.details.terms");
  const locale = useLocale();
  const lines = value.split(/\r?\n/);
  const first = options.find((option) => sameOfferTerm(lines[0], option));
  const [other, setOther] = useState(Boolean(value && !first));
  const selected = first ?? (other || value ? "other" : "");
  const detail = first ? lines.slice(1).join("\n") : value;
  function choose(next: string) {
    setOther(next === "other");
    if (!next) onChange("");
    else if (next === "other") onChange(detail);
    else onChange([next, detail].filter(Boolean).join("\n"));
  }
  return (
    <div className="grid gap-2">
      <HiddenInput name={"offer_" + name} value={value} />
      <SelectInput
        label={title}
        value={selected}
        onChange={choose}
        options={[
          { value: "", label: t("unspecified") },
          ...options,
          { value: "other", label: t("otherOption") },
        ]}
      />
      {selected && (
        <Label variant="uppercase">
          {t(selected === "other" ? "specify" : "additional", { title: title.toLocaleLowerCase(locale) })}
          <Textarea
            rows={2}
            maxLength={20000}
            value={detail}
            onChange={(e) =>
              onChange(
                [first ? lines[0] : "", e.target.value]
                  .filter(Boolean)
                  .join("\n"),
              )
            }
          />
        </Label>
      )}
    </div>
  );
}

export function PresetTerms({
  name,
  title,
  options,
  value,
  onChange,
  dropdown = false,
}: TermProps & { dropdown?: boolean }) {
  const t = useTranslations("adminOfferEditor.details.terms");
  const locale = useLocale();
  const [custom, setCustom] = useState(false);
  const rows = value.split(/\r?\n/);
  const customText = rows
    .filter((line) => !options.some((option) => sameOfferTerm(line, option)))
    .join("\n");
  const selected = options.filter((option) => hasOfferTerm(value, option));
  const checks = (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <Label variant="pill" key={option}>
          <ChoiceInput
            checked={hasOfferTerm(value, option)}
            onChange={(e) =>
              onChange(toggleOfferTerm(value, option, e.target.checked))
            }
          />
          {option}
        </Label>
      ))}
    </div>
  );
  return (
    <Fieldset className="grid min-w-0 gap-2">
      <Legend className="mb-2 text-sm font-semibold text-navy">{title}</Legend>
      <HiddenInput name={"offer_" + name} value={value} />
      {dropdown ? (
        <Disclosure
          variant="picker"
          summary={
            <>
              <span>
                {selected.length
                  ? selected.join(", ")
                  : customText
                    ? t("customShift")
                    : t("chooseShifts")}
              </span>
              <span aria-hidden>▾</span>
            </>
          }
        >
          <div className="pb-3">{checks}</div>
        </Disclosure>
      ) : (
        checks
      )}
      {custom || customText ? (
        <div className="grid gap-1">
          <Label variant="uppercase" htmlFor={"offer-custom-" + name}>
            {t(dropdown ? "otherShift" : "otherDetails", { title: title.toLocaleLowerCase(locale) })}
          </Label>
          {name === "requirements" && (
            <Paragraph id="offer-requirements-hint" variant="small" tone="muted">
              {t("requirementHint")}
            </Paragraph>
          )}
          <Textarea
            id={"offer-custom-" + name}
            aria-describedby={
              name === "requirements" ? "offer-requirements-hint" : undefined
            }
            rows={2}
            maxLength={20000}
            value={customText}
            onChange={(e) =>
              onChange(
                [
                  ...rows.filter((line) =>
                    options.some((option) => sameOfferTerm(line, option)),
                  ),
                  e.target.value,
                ]
                  .filter(Boolean)
                  .join("\n"),
              )
            }
          />
        </div>
      ) : (
        <Button
          variant="custom"
          type="button"
          className="w-fit py-1 text-sm font-semibold text-blue underline"
          onClick={() => setCustom(true)}
        >
          {t(dropdown ? "addOtherShift" : "addCustomText")}
        </Button>
      )}
    </Fieldset>
  );
}
