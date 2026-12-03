import {
  offerHeadings,
  type OfferPart,
  headingKinds,
  otherLocality,
  offerLocations,
} from "@/constants/offers";

export {
  offerHeadings,
  type OfferPart,
  otherLocality,
  offerLocations,
  inclusionStatements,
} from "@/constants/offers";

import type { Job } from "./job-model";

export type OfferParts = Record<OfferPart, string>;
const keys = Object.keys(offerHeadings) as OfferPart[];
const empty = (): OfferParts => ({
  overview: "",
  duties: "",
  requirements: "",
  skills: "",
  schedule: "",
  modality: "",
  contract: "",
  shifts: "",
  inclusion: "",
  conditions: "",
});

type Chunk = { key: OfferPart | null; raw: string; value: string };

function descriptionChunks(source: string): Chunk[] {
  const chunks: Chunk[] = [];
  const blocks = source.split(/(\r?\n[ \t]*\r?\n(?:[ \t]*\r?\n)*)/);
  for (const [i, block] of blocks.entries()) {
    if (!block) continue;
    if (i % 2) {
      chunks.push({ key: null, raw: block, value: "" });
      continue;
    }
    let current: Chunk | undefined;
    const lines = block.match(/[^\n]*\n|[^\n]+$/g) ?? [];
    for (const raw of lines) {
      const line = raw.replace(/\r?\n$/, "");
      const heading = line.match(/^\s*(?:[•●▪-]\s*)?([^:\n]{1,64}):\s*(.*)$/);
      const mapped =
        heading &&
        headingKinds.find(([, pattern]) => pattern.test(heading[1].trim()));
      let key = mapped?.[0],
        value = mapped && heading ? heading[2] : line;
      if (!key && /^\s*Se valorar[áa](?:n)?(?:\s|$)/i.test(line))
        key = "skills";
      // A named condition after a labelled one-line schedule starts a separate detail.
      if (
        !key &&
        heading &&
        current &&
        ["schedule", "modality", "shifts", "contract"].includes(
          current.key ?? "",
        )
      )
        key = "conditions";
      if (key || !current) {
        current = { key: key ?? "overview", raw: "", value: "" };
        chunks.push(current);
      }
      current.raw += raw;
      current.value += (current.value ? "\n" : "") + value;
    }
  }
  return chunks;
}
export function readOfferParts(source: string): OfferParts {
  const parts = empty();
  for (const chunk of descriptionChunks(source)) {
    if (!chunk.key || !chunk.value.trim()) continue;
    parts[chunk.key] += (parts[chunk.key] ? "\n\n" : "") + chunk.value.trim();
  }
  return parts;
}

function section(key: OfferPart, value: string) {
  // Repeat the label for independent paragraphs so that reopening the editor reproduces them.
  return value
    .trim()
    .split(/\n\s*\n/)
    .map((paragraph) => offerHeadings[key] + ": " + paragraph.trim())
    .join("\n\n");
}
export function writeOfferParts(original: string, parts: OfferParts): string {
  const previous = readOfferParts(original);
  const changed = new Set(
    keys.filter((key) => parts[key].trim() !== previous[key]),
  );
  if (!changed.size) return original;
  const handled = new Set<OfferPart>();
  let result = "";
  for (const chunk of descriptionChunks(original)) {
    if (!chunk.key || !changed.has(chunk.key)) {
      result += chunk.raw;
      continue;
    }
    if (!handled.has(chunk.key) && parts[chunk.key].trim()) {
      result += section(chunk.key, parts[chunk.key]);
      if (chunk.raw.endsWith("\n"))
        result += chunk.raw.endsWith("\r\n") ? "\r\n" : "\n";
    }
    handled.add(chunk.key);
  }
  for (const key of keys) {
    if (!changed.has(key) || handled.has(key) || !parts[key].trim()) continue;
    result += (result.trim() ? "\n\n" : "") + section(key, parts[key]);
  }
  return result.trim();
}

export function knownLocality(location: string) {
  return (
    !!location.trim() &&
    !/^(?:sin especificar|a confirmar|no informad[oa]|sin informar)$/i.test(
      location.trim(),
    )
  );
}
export function detailsContentError(
  parts: OfferParts,
  original: string,
  description: string,
) {
  const legacy = original ? readOfferParts(original) : null;
  const legacyOnly =
    legacy && !legacy.overview && !legacy.duties && description === original;
  if (!parts.overview.trim() && !parts.duties.trim() && !legacyOnly)
    return "Describí el puesto o indicá sus tareas principales.";
  if (!description.trim() || description.length > 20000)
    return "La descripción completa debe tener entre 1 y 20.000 caracteres.";
  return "";
}
export function validateOfferDetails(
  form: FormData,
  prior?: Job,
): { description: string; location: string } | { error: string } {
  const selection = String(form.get("location") ?? "").trim();
  const isOther = selection === otherLocality;
  const location = isOther
    ? String(form.get("otherLocation") ?? "").trim()
    : selection;
  if (
    !knownLocality(location) ||
    location === otherLocality ||
    location.length > 200 ||
    (!isOther &&
      !offerLocations.includes(selection) &&
      selection !== prior?.location)
  )
    return {
      error:
        "Seleccioná la localidad del puesto. Si elegís Otra localidad, escribí su nombre.",
    };
  const original = prior?.description ?? "";
  const parts = readOfferParts(original);
  for (const key of keys) {
    const value = form.get("offer_" + key);
    if (value !== null) parts[key] = String(value).trim();
  }
  const description = writeOfferParts(original, parts);
  const error = detailsContentError(parts, original, description);
  if (error) return { error };
  return { location, description };
}

export function sameOfferTerm(line: string, term: string) {
  const clean = (text: string) =>
    text
      .trim()
      .replace(/^[•●▪-]\s*/, "")
      .replace(/[.;]$/, "")
      .trim()
      .toLocaleLowerCase("es-AR");
  return clean(line) === clean(term);
}
export function hasOfferTerm(value: string, term: string) {
  return value.split(/\r?\n/).some((line) => sameOfferTerm(line, term));
}
export function toggleOfferTerm(value: string, term: string, enable: boolean) {
  if (enable)
    return hasOfferTerm(value, term)
      ? value
      : [value, term].filter(Boolean).join("\n");
  return value
    .split(/\r?\n/)
    .filter((line) => !sameOfferTerm(line, term))
    .join("\n")
    .trim();
}
