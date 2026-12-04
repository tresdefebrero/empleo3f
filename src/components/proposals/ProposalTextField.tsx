import { Input, Textarea } from "@/components/ui/Controls";
import { Label } from "@/components/ui/Label";
import { Paragraph } from "@/components/ui/Typography";
import type { TextFieldProps } from "@/types/proposals/forms";
import { useTranslations } from "next-intl";

export function ProposalTextField({
  name,
  label,
  hint,
  optional,
  multiline,
  maxLength = 160,
  type = "text",
  autoComplete,
}: TextFieldProps) {
  const t = useTranslations("proposalForm");
  const input = {
    id: name,
    name,
    required: !optional,
    maxLength,
    autoComplete,
    "aria-describedby": hint ? name + "-hint" : undefined,
  };
  return (
    <div data-help={name.startsWith("contact") ? "contact" : name}>
      <Label variant="field" htmlFor={name}>
        {label}
        {optional && <span className="font-normal"> {t("optional")}</span>}
      </Label>
      {multiline ? (
        <Textarea
          variant="rounded"
          {...input}
          rows={4}
          className="mt-1.5 min-h-24"
        />
      ) : (
        <Input variant="rounded" {...input} type={type} className="mt-1.5" />
      )}
      {hint && (
        <Paragraph id={name + "-hint"} variant="small" tone="muted" className="mt-1">
          {hint}
        </Paragraph>
      )}
    </div>
  );
}
