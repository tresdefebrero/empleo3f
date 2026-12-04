"use client";
import { HiddenInput, Fieldset, FormGrid } from "@/components/ui/FormLayout";
import type { OfferPart } from "@/types/offers/details";
import type { Job } from "@/types/offers/offer";
import { useTranslations } from "next-intl";
import { Legend, Label } from "@/components/ui/Label";
import {
  narrativeFields,
  contractTerms,
  modalities,
  skillPresets,
} from "@/constants/admin/offer-editor";
import {
  timeSlots,
  workSchedules,
  quickRequirements,
} from "@/constants/proposals";
import { inclusionStatements, offerLocations, otherLocality } from "@/constants/offers";

import { Paragraph } from "@/components/ui/Typography";
import { Input, Switch, Textarea } from "@/components/ui/Controls";

import { useEffect, useRef, useState } from "react";

import { SingleTerm, PresetTerms } from "./offer-term-inputs";

import { SelectInput } from "@/components/ui/SelectInput";
import {
  detailsContentError,
  hasOfferTerm,
  toggleOfferTerm,
  knownLocality,
  readOfferParts,
  writeOfferParts,
} from "@/services/offers/editor-details";

export function OfferDetails({
  job,
  fromProposal = false,
}: {
  job?: Omit<Job, "id">;
  fromProposal?: boolean;
}) {
  const t = useTranslations("adminOfferEditor.details");
  const errors = useTranslations("adminErrors");
  const [title, setTitle] = useState(job?.title ?? "");
  const [source, setSource] = useState(job?.source ?? "");
  const [status, setStatus] = useState<string>(job?.status ?? "unverified");
  const [parts, setParts] = useState(() =>
    readOfferParts(job?.description ?? ""),
  );
  const update = (key: OfferPart) => (value: string) =>
    setParts((previous) => ({ ...previous, [key]: value }));
  const priorLocation = job?.location?.trim() ?? "";
  const initial = knownLocality(priorLocation) ? priorLocation : "";
  const outside = !!initial && !offerLocations.includes(initial);
  const [locality, setLocality] = useState(outside ? otherLocality : initial);
  const [other, setOther] = useState(outside ? initial : "");
  const description = writeOfferParts(job?.description ?? "", parts);
  const overviewRef = useRef<HTMLTextAreaElement>(null);
  const localityRef = useRef<HTMLInputElement>(null);
  const contentErrorKey = detailsContentError(
    parts,
    job?.description ?? "",
    description,
  );
  const contentError = contentErrorKey ? errors(contentErrorKey) : "";
  useEffect(() => {
    overviewRef.current?.setCustomValidity(contentError);
  }, [contentError]);
  useEffect(() => {
    localityRef.current?.setCustomValidity(
      knownLocality(other) && other.trim() !== otherLocality
        ? ""
        : errors("missingOtherLocality"),
    );
  }, [locality, other, errors]);
  const overviewRequired =
    !parts.duties.trim() &&
    (!job?.description || !Object.values(parts).some((value) => value.trim()));
  return (
    <div className="grid min-w-0 gap-5">
      <HiddenInput name="detailsFormat" value="sections" />
      <HiddenInput name="description" value={description} />
      <FormGrid>
        <Label variant="uppercase">
          {t("title")}
          <Input
            name="title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            maxLength={180}
          />
        </Label>
        <Label variant="uppercase">
          {t("source")}
          <Input
            name="source"
            value={source}
            onChange={(event) => setSource(event.target.value)}
            required
            maxLength={300}
          />
        </Label>
        <SelectInput
          id="offer-location"
          name="location"
          label={t("locality")}
          placeholder={t("localityPlaceholder")}
          required
          autocomplete
          options={offerLocations}
          value={locality}
          onChange={setLocality}
        />
        {locality === otherLocality && (
          <Label variant="uppercase">
            {t("otherLocalityName")}
            <Input
              ref={localityRef}
              name="otherLocation"
              required
              maxLength={200}
              autoComplete="off"
              value={other}
              onChange={(event) => setOther(event.target.value)}
            />
          </Label>
        )}
        {fromProposal ? (
          <HiddenInput name="status" value="open" />
        ) : (
          <SelectInput
            label={t("status")}
            name="status"
            value={status}
            onChange={setStatus}
            options={[
              { value: "unverified", label: t("statuses.unverified") },
              { value: "open", label: t("statuses.open") },
              { value: "closed", label: t("statuses.closed") },
            ]}
          />
        )}
      </FormGrid>
      <Fieldset className="grid min-w-0 gap-4 rounded-lg border border-line p-4">
        <Legend className="px-1 font-semibold text-navy">
          {t("content")}
        </Legend>
        <Paragraph variant="small" tone="muted">
          {t("intro")}
        </Paragraph>
        {narrativeFields.map((key) => (
          <Label variant="uppercase" key={key}>
            {t(`headings.${key}`)}
            <span className="text-sm font-normal tracking-normal text-slate-600 normal-case">
              {t(`hints.${key}`)}
            </span>
            <Textarea
              ref={key === "overview" ? overviewRef : undefined}
              rows={3}
              name={"offer_" + key}
              required={key === "overview" && overviewRequired}
              maxLength={20000}
              value={parts[key]}
              onChange={(event) => update(key)(event.target.value)}
            />
          </Label>
        ))}
        <PresetTerms
          name="requirements"
          title={t("headings.requirements")}
          options={quickRequirements}
          value={parts.requirements}
          onChange={update("requirements")}
        />
        <PresetTerms
          name="skills"
          title={t("headings.skills")}
          options={skillPresets}
          value={parts.skills}
          onChange={update("skills")}
        />
        <FormGrid>
          <SingleTerm
            name="modality"
            title={t("headings.modality")}
            options={modalities}
            value={parts.modality}
            onChange={update("modality")}
          />
          <SingleTerm
            name="schedule"
            title={t("headings.schedule")}
            options={workSchedules}
            value={parts.schedule}
            onChange={update("schedule")}
          />
          <PresetTerms
            name="shifts"
            title={t("headings.shifts")}
            options={[...timeSlots, "Rotativos"]}
            value={parts.shifts}
            onChange={update("shifts")}
            dropdown
          />
          <SingleTerm
            name="contract"
            title={t("headings.contract")}
            options={contractTerms}
            value={parts.contract}
            onChange={update("contract")}
          />
        </FormGrid>
        <Label variant="uppercase">
          {t("headings.conditions")}
          <Textarea
            name="offer_conditions"
            rows={3}
            maxLength={20000}
            value={parts.conditions}
            onChange={(e) => update("conditions")(e.target.value)}
          />
        </Label>
        <Fieldset className="grid gap-3 rounded-lg bg-mint p-4">
          <Legend className="px-1 text-sm font-semibold text-navy">
            {t("headings.inclusion")}
          </Legend>
          <HiddenInput name="offer_inclusion" value={parts.inclusion} />
          {Object.entries(inclusionStatements).map(([key, term]) => (
            <Label
              key={key}
              className="flex items-center justify-between gap-4 text-sm"
            >
              {t(`inclusion.${key}`)}
              <Switch
                checked={hasOfferTerm(parts.inclusion, term)}
                onChange={(e) =>
                  update("inclusion")(
                    toggleOfferTerm(parts.inclusion, term, e.target.checked),
                  )
                }
              />
            </Label>
          ))}
        </Fieldset>
        {description.length > 20000 && (
          <Paragraph role="alert" variant="small" tone="danger">
            {errors("descriptionLength")}
          </Paragraph>
        )}
      </Fieldset>
    </div>
  );
}
