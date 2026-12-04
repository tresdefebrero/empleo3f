"use client";
import { HiddenInput, Fieldset } from "@/components/ui/FormLayout";
import type { OfferPart } from "@/types/offers/details";
import type { Job } from "@/types/offers/offer";
import { useTranslations } from "next-intl";
import { Legend, Label } from "@/components/ui/Label";
import {
  narrativeFields,
  hints,
  skillPresets,
} from "@/constants/admin/offer-editor";
import {
  timeSlots,
  workSchedules,
  quickRequirements,
} from "@/constants/proposals";
import { inclusionStatements, offerHeadings, offerLocations, otherLocality } from "@/constants/offers";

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
} from "@/lib/offers/offer-details";

export function OfferDetails({ job }: { job?: Job }) {
  const t = useTranslations("adminErrors");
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
  const contentError = contentErrorKey ? t(contentErrorKey) : "";
  useEffect(() => {
    overviewRef.current?.setCustomValidity(contentError);
  }, [contentError]);
  useEffect(() => {
    localityRef.current?.setCustomValidity(
      knownLocality(other) && other.trim() !== otherLocality
        ? ""
        : t("missingOtherLocality"),
    );
  }, [locality, other, t]);
  const overviewRequired =
    !parts.duties.trim() &&
    (!job?.description || !Object.values(parts).some((value) => value.trim()));
  return (
    <div className="grid min-w-0 gap-5">
      <HiddenInput name="detailsFormat" value="sections" />
      <HiddenInput name="description" value={description} />
      <Label variant="uppercase">
        Título del puesto
        <Input
          name="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
          maxLength={180}
        />
      </Label>
      <Label variant="uppercase">
        Organización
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
        label="Localidad del puesto"
        placeholder="Buscá una localidad"
        required
        autocomplete
        options={offerLocations}
        value={locality}
        onChange={setLocality}
      />
      {locality === otherLocality && (
        <Label variant="uppercase">
          Nombre de la localidad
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
      <SelectInput
        label="Estado de la convocatoria"
        name="status"
        value={status}
        onChange={setStatus}
        options={[
          { value: "unverified", label: "Sin verificar" },
          { value: "open", label: "Abierta a postulaciones" },
          { value: "closed", label: "Cerrada" },
        ]}
      />
      <Fieldset className="grid min-w-0 gap-4 rounded-lg border border-line p-4">
        <Legend className="px-1 font-semibold text-navy">
          Contenido de la oferta
        </Legend>
        <Paragraph variant="small" tone="muted">
          Completá la descripción o las tareas del puesto. Agregá los demás
          detalles que correspondan a la búsqueda.
        </Paragraph>
        {narrativeFields.map((key) => (
          <Label variant="uppercase" key={key}>
            {offerHeadings[key]}
            <span className="text-sm font-normal tracking-normal text-slate-600 normal-case">
              {hints[key]}
            </span>
            <Textarea
              ref={key === "overview" ? overviewRef : undefined}
              rows={3}
              name={"offer_" + key}
              required={key === "overview" && overviewRequired}
              maxLength={20000}
              value={parts[key]}
              onChange={(event) =>
                setParts((prev) => ({ ...prev, [key]: event.target.value }))
              }
            />
          </Label>
        ))}
        <PresetTerms
          name="requirements"
          title={offerHeadings.requirements}
          options={quickRequirements}
          value={parts.requirements}
          onChange={update("requirements")}
        />
        <PresetTerms
          name="skills"
          title={offerHeadings.skills}
          options={skillPresets}
          value={parts.skills}
          onChange={update("skills")}
        />
        <SingleTerm
          name="modality"
          title={offerHeadings.modality}
          options={["Presencial", "Híbrida", "Remota"]}
          value={parts.modality}
          onChange={update("modality")}
        />
        <SingleTerm
          name="schedule"
          title={offerHeadings.schedule}
          options={workSchedules}
          value={parts.schedule}
          onChange={update("schedule")}
        />
        <PresetTerms
          name="shifts"
          title={offerHeadings.shifts}
          options={[...timeSlots, "Rotativos"]}
          value={parts.shifts}
          onChange={update("shifts")}
          dropdown
        />
        <SingleTerm
          name="contract"
          title={offerHeadings.contract}
          options={[
            "Por tiempo indeterminado",
            "A plazo fijo",
            "Eventual",
            "Por temporada",
            "Pasantía",
          ]}
          value={parts.contract}
          onChange={update("contract")}
        />
        <Label variant="uppercase">
          {offerHeadings.conditions}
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
            {offerHeadings.inclusion}
          </Legend>
          <HiddenInput name="offer_inclusion" value={parts.inclusion} />
          {(
            [
              [
                inclusionStatements.cud,
                "Quiero difundir esta vacante entre personas con Certificado Único de Discapacidad (CUD)",
              ],
              [
                inclusionStatements.adjustments,
                "Podemos ofrecer ajustes en el proceso de selección",
              ],
            ] as const
          ).map(([term, text]) => (
            <Label
              key={term}
              className="flex items-center justify-between gap-4 text-sm"
            >
              {text}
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
            {t("descriptionLength")}
          </Paragraph>
        )}
      </Fieldset>
    </div>
  );
}
