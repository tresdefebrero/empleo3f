import type { ApplicationField } from "@/types/applications/application-sections";
import type { Job } from "@/types/offers/offer";
import { Card } from "@/components/ui/Card";
import { applicationSteps, optionTypes } from "@/constants/application";

import { Heading, Paragraph } from "@/components/ui/Typography";
import { applicationSections } from "@/services/applications/application-sections";
import { useTranslations } from "next-intl";

export function ApplicationPreview({ fields }: { fields: Job["fields"] }) {
  const t = useTranslations("adminOfferEditor.preview");
  const application = useTranslations("application");
  const groups = applicationSections(fields, (name) => application(`defaultFields.${name}`));

  function controlName(field: ApplicationField) {
    if (field.autocomplete) return t("autocomplete");
    if (field.type === "checkbox" && field.options?.length)
      return application("fieldTypes.multiselect");
    if (field.type === "file") return application("pdfHint");
    const key = `fieldTypes.${field.type}` as const;
    return application.has(key) ? application(key) : field.type;
  }

  return (
    <section
      aria-label={t("label")}
      className="space-y-5 text-navy"
    >
      {applicationSteps.map((step, index) => (
        <Card key={step} className="px-4 py-3">
          <Heading as="h3" variant="label" className="mb-2">
            {index + 1}. {application(`stepLabels.${step}`)}
          </Heading>
          {index < 2 ? (
            <dl className="divide-y divide-line">
              {groups[index].map((field) => (
                <div key={field.name} className="py-2">
                  <dt className="font-medium break-words">
                    {field.label || t("untitled")}
                  </dt>
                  <dd className="text-sm text-slate-600">
                    {controlName(field)} ·{" "}
                    {application(field.required ? "required" : "optionalLabel")}
                    {field.options?.length &&
                    (optionTypes.has(field.type) || field.type === "checkbox") ? (
                      <ul aria-label={t("options")} className="mt-1 list-disc pl-5">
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
              <Paragraph variant="small" tone="secondary">
                {t("summary")}
              </Paragraph>
              <ul
                aria-label={t("summaryFields")}
                className="mt-2 list-disc pl-5 text-sm"
              >
                {groups.flat().map((field) => (
                  <li key={field.name}>{field.label || t("untitled")}</li>
                ))}
              </ul>
            </>
          )}
        </Card>
      ))}
    </section>
  );
}
