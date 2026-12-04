import { useTranslations } from "next-intl";
import { ExternalLink } from "@/assets/icons";
import { CalendarInput } from "@/components/ui/CalendarInput";
import { ChoiceInput, Input, Textarea } from "@/components/ui/Controls";
import { Fieldset, FormGrid } from "@/components/ui/FormLayout";
import { Label, Legend } from "@/components/ui/Label";
import { Link } from "@/components/ui/Link";
import { SelectInput } from "@/components/ui/SelectInput";
import { Paragraph } from "@/components/ui/Typography";
import { birthDateLimit } from "@/services/applications/field-validation";
import type { ApplyQuestionProps } from "@/types/applications/form";

export function ApplicationQuestion({ field, jobTitle }: ApplyQuestionProps) {
  const t = useTranslations("application");
  const { name, type, required, options } = field;
  const text = field.label + (required ? " *" : " " + t("optional"));
  const props = {
    id: "pregunta-" + name,
    name,
    required,
    label: required ? field.label : text,
  };
  if (type === "date")
    return (
      <CalendarInput
        {...props}
        max={birthDateLimit(field.label)}
      />
    );
  if (type === "select")
    return (
      <SelectInput
        {...props}
        options={options || []}
        autocomplete={field.autocomplete}
      />
    );
  if (type === "checkbox" && !options?.length)
    return (
      <Label variant="choiceRow">
        <ChoiceInput name={name} value="Sí" required={required} />
        {text}
      </Label>
    );
  if (type === "radio" || type === "multiselect" || type === "checkbox") {
    return (
      <Fieldset
        className="min-w-0 rounded border border-line px-4 py-2"
        data-required-group={required ? name : undefined}
      >
        <Legend className="px-2 text-xs font-semibold tracking-wide uppercase">
          {text}
        </Legend>
        <FormGrid variant="choices">
          {options?.map((option) => (
            <Label variant="choiceRow" key={option}>
              <ChoiceInput
                type={type === "radio" ? "radio" : "checkbox"}
                name={name}
                value={option}
                required={required && type === "radio"}
              />
              {option}
            </Label>
          ))}
        </FormGrid>
      </Fieldset>
    );
  }
  if (type === "file")
    return (
      <div className="grid gap-2">
        <Label variant="application" htmlFor={"archivo-" + name}>
          {text}
        </Label>
        <Input
          id={"archivo-" + name}
          type="file"
          accept=".pdf,application/pdf"
          name={name}
          required
          aria-describedby={"ayuda-archivo-" + name}
        />
        <Paragraph id={"ayuda-archivo-" + name} variant="caption" tone="muted">
          {t("pdfHint")}
        </Paragraph>
        {name === "cv" && (
          <Paragraph variant="small" tone="secondary">
            {t("cvQuestion")}{" "}
            <Link
              className="font-semibold text-navy underline underline-offset-2"
              href={"/ayuda/cv?puesto=" + encodeURIComponent(jobTitle)}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("cvGuideLink")}{" "}
              <ExternalLink
                size={14}
                aria-hidden
                className="inline align-baseline"
              />
              <span className="sr-only"> {t("opensInNewTab")}</span>
            </Link>
          </Paragraph>
        )}
      </div>
    );
  return (
    <Label variant="application">
      {text}
      {type === "textarea" ? (
        <Textarea rows={4} name={name} required={required} maxLength={4000} />
      ) : (
        <Input
          name={name}
          type={type}
          autoComplete={
            name === "name"
              ? "name"
              : name === "email"
                ? "email"
                : name === "phone"
                  ? "tel"
                  : undefined
          }
          maxLength={
            name === "name"
              ? 160
              : name === "email"
                ? 254
                : name === "phone"
                  ? 80
                  : 4000
          }
          required={required}
          step={type === "number" ? "any" : undefined}
        />
      )}
    </Label>
  );
}
