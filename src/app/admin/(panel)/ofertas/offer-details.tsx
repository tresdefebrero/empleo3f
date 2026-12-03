"use client";

import { useEffect, useRef, useState } from "react";
import { control, label } from "@/components/municipal-styles";
import { SelectInput } from "@/components/ui/ApplicationInputs";
import type { Job } from "@/lib/job-model";
import {
  detailsContentError,
  knownLocality,
  offerHeadings,
  offerLocations,
  otherLocality,
  readOfferParts,
  writeOfferParts,
  type OfferPart,
} from "@/lib/offer-details";

const hints: Record<OfferPart, string> = {
  overview: "Presentá la búsqueda y el contexto del puesto.",
  duties: "Indicá las tareas principales de una jornada habitual.",
  requirements: "Detallá qué condiciones son indispensables para postularse.",
  skills: "Incluí conocimientos o experiencia que suman al perfil.",
  schedule: "Por ejemplo, lunes a viernes de 8 a 17 o turnos rotativos.",
  modality: "Por ejemplo, presencial, híbrida o remota.",
  conditions:
    "Indicá el tipo de contratación y cualquier otra condición de la oferta.",
};
export function OfferDetails({ job }: { job?: Job }) {
  const [title, setTitle] = useState(job?.title ?? "");
  const [source, setSource] = useState(job?.source ?? "");
  const [status, setStatus] = useState<string>(job?.status ?? "unverified");
  const [parts, setParts] = useState(() =>
    readOfferParts(job?.description ?? ""),
  );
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
          onChange={event => setTitle(event.target.value)}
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
          onChange={event => setSource(event.target.value)}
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
          onChange={event => setStatus(event.target.value)}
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
        {(Object.keys(offerHeadings) as OfferPart[]).map((key) => (
          <label key={key} className={label}>
            {offerHeadings[key]}
            <span className="text-sm font-normal tracking-normal text-slate-600 normal-case">
              {hints[key]}
            </span>
            <textarea
              ref={key === "overview" ? overviewRef : undefined}
              className={control}
              rows={key === "schedule" || key === "modality" ? 2 : 3}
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
        {description.length > 20000 && (
          <p role="alert" className="text-sm text-red-800">
            La descripción completa supera los 20.000 caracteres.
          </p>
        )}
      </fieldset>
    </div>
  );
}
