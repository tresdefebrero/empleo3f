"use client";

import { useEffect, useRef, useState } from "react";
import { control, label } from "@/components/municipal-styles";
import { SingleTerm, PresetTerms } from "./offer-term-inputs";
import { timeSlots, workSchedules } from "@/lib/proposal-availability";
import { quickRequirements } from "@/lib/proposal-requirements";
import { SelectInput } from "@/components/ui/ApplicationInputs";
import type { Job } from "@/lib/job-model";
import {
  detailsContentError,
  inclusionStatements,
  hasOfferTerm,
  toggleOfferTerm,
  knownLocality,
  offerHeadings,
  offerLocations,
  otherLocality,
  readOfferParts,
  writeOfferParts,
  type OfferPart,
} from "@/lib/offer-details";

const narrativeFields = ["overview", "duties"] as const;
const hints = {
  overview: "Presentá la búsqueda y el contexto del puesto.",
  duties: "Indicá las tareas principales de una jornada habitual.",
};
const skillPresets = [
  "Trabajo en equipo",
  "Comunicación",
  "Atención al cliente",
  "Manejo de herramientas informáticas",
  "Organización y planificación",
];
export function OfferDetails({ job }: { job?: Job }) {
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
  const contentError = detailsContentError(
    parts,
    job?.description ?? "",
    description,
  );
  useEffect(() => {
    overviewRef.current?.setCustomValidity(contentError);
  }, [contentError]);
  useEffect(() => {
    localityRef.current?.setCustomValidity(
      knownLocality(other) && other.trim() !== otherLocality
        ? ""
        : "Ingresá el nombre de la localidad.",
    );
  }, [locality, other]);
  const overviewRequired =
    !parts.duties.trim() &&
    (!job?.description || !Object.values(parts).some((value) => value.trim()));
  return (
    <div className="grid min-w-0 gap-5">
      <input type="hidden" name="detailsFormat" value="sections" />
      <input type="hidden" name="description" value={description} />
      <label className={label}>
        Título del puesto
        <input
          className={control}
          name="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
          maxLength={180}
        />
      </label>
      <label className={label}>
        Organización
        <input
          className={control}
          name="source"
          value={source}
          onChange={(event) => setSource(event.target.value)}
          required
          maxLength={300}
        />
      </label>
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
        <label className={label}>
          Nombre de la localidad
          <input
            ref={localityRef}
            name="otherLocation"
            className={control}
            required
            maxLength={200}
            autoComplete="off"
            value={other}
            onChange={(event) => setOther(event.target.value)}
          />
        </label>
      )}
      <label className={label}>
        Estado de la convocatoria
        <select
          name="status"
          className={control}
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="unverified">Sin verificar</option>
          <option value="open">Abierta a postulaciones</option>
          <option value="closed">Cerrada</option>
        </select>
      </label>
      <fieldset className="grid min-w-0 gap-4 rounded-lg border border-line p-4">
        <legend className="px-1 font-semibold text-navy">
          Contenido de la oferta
        </legend>
        <p className="text-sm text-slate-600">
          Completá la descripción o las tareas del puesto. Agregá los demás
          detalles que correspondan a la búsqueda.
        </p>
        {narrativeFields.map((key) => (
          <label key={key} className={label}>
            {offerHeadings[key]}
            <span className="text-sm font-normal tracking-normal text-slate-600 normal-case">
              {hints[key]}
            </span>
            <textarea
              ref={key === "overview" ? overviewRef : undefined}
              className={control}
              rows={3}
              name={"offer_" + key}
              required={key === "overview" && overviewRequired}
              maxLength={20000}
              value={parts[key]}
              onChange={(event) =>
                setParts((prev) => ({ ...prev, [key]: event.target.value }))
              }
            />
          </label>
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
        <label className={label}>
          {offerHeadings.conditions}
          <textarea
            name="offer_conditions"
            className={control}
            rows={3}
            maxLength={20000}
            value={parts.conditions}
            onChange={(e) => update("conditions")(e.target.value)}
          />
        </label>
        <fieldset className="grid gap-3 rounded-lg bg-mint p-4">
          <legend className="px-1 text-sm font-semibold text-navy">
            {offerHeadings.inclusion}
          </legend>
          <input name="offer_inclusion" type="hidden" value={parts.inclusion} />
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
            <label
              key={term}
              className="flex items-center justify-between gap-4 text-sm"
            >
              {text}
              <input
                type="checkbox"
                role="switch"
                checked={hasOfferTerm(parts.inclusion, term)}
                onChange={(e) =>
                  update("inclusion")(
                    toggleOfferTerm(parts.inclusion, term, e.target.checked),
                  )
                }
                className="relative h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-full bg-slate-500 before:absolute before:top-1 before:left-1 before:size-4 before:rounded-full before:bg-white checked:bg-navy checked:before:translate-x-5 motion-safe:before:transition-transform"
              />
            </label>
          ))}
        </fieldset>
        {description.length > 20000 && (
          <p role="alert" className="text-sm text-red-800">
            La descripción completa supera los 20.000 caracteres.
          </p>
        )}
      </fieldset>
    </div>
  );
}
