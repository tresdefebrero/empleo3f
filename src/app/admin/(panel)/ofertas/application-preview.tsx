import { Heading, Paragraph } from "@/components/ui/Typography";
import {
  applicationSections,
  applicationSteps,
  type ApplicationField,
} from "@/lib/application-sections";
import type { Job } from "@/lib/job-model";

const fieldTypes: Record<string, string> = {
  text: "Texto breve",
  textarea: "Texto extenso",
  email: "Correo electrónico",
  tel: "Teléfono",
  url: "Enlace",
  number: "Número",
  date: "Fecha",
  select: "Lista de opciones",
  radio: "Una opción",
  multiselect: "Varias opciones",
  checkbox: "Casilla de aceptación",
  file: "Archivo PDF de hasta 4 MB",
};
function controlName(field: ApplicationField) {
  if (field.autocomplete) return "Lista con autocompletado";
  if (field.type === "checkbox" && field.options?.length)
    return "Varias opciones";
  return fieldTypes[field.type] || field.type;
}
export function ApplicationPreview({ fields }: { fields: Job["fields"] }) {
  const groups = applicationSections(fields);
  return (
    <section
      aria-label="Vista previa de la postulación"
      className="space-y-5 text-navy"
    >
      {applicationSteps.map((step, index) => (
        <section
          key={step}
          className="rounded-lg border border-line bg-white px-4 py-3"
        >
          <Heading as="h3" className="mb-2 text-base font-semibold">
            {index + 1}. {step}
          </Heading>
          {index < 2 ? (
            <dl className="divide-y divide-line">
              {groups[index].map((field) => (
                <div key={field.name} className="py-2">
                  <dt className="font-medium break-words">
                    {field.label || "Campo sin título"}
                  </dt>
                  <dd className="text-sm text-slate-600">
                    {controlName(field)} ·{" "}
                    {field.required ? "Obligatorio" : "Opcional"}
                    {field.options?.length &&
                    ["select", "radio", "multiselect", "checkbox"].includes(
                      field.type,
                    ) ? (
                      <ul aria-label="Opciones" className="mt-1 list-disc pl-5">
                        {field.options.map((option, i) => (
                          <li key={i} className="break-words">
                            {option}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <>
              <Paragraph variant="detail">
                La persona revisa estas respuestas y el nombre del archivo
                adjunto antes de enviar la postulación.
              </Paragraph>
              <ul
                aria-label="Campos del resumen"
                className="mt-2 list-disc pl-5 text-sm"
              >
                {groups.flat().map((field) => (
                  <li key={field.name}>{field.label || "Campo sin título"}</li>
                ))}
              </ul>
            </>
          )}
        </section>
      ))}
    </section>
  );
}
