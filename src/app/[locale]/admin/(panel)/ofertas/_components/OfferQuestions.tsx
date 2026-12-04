import { Button, ChoiceInput, Input, Textarea } from "@/components/ui/Controls";
import { Fieldset, FormGrid } from "@/components/ui/FormLayout";
import { Label, Legend } from "@/components/ui/Label";
import { SelectInput } from "@/components/ui/SelectInput";
import { Paragraph } from "@/components/ui/Typography";
import { questionPresets } from "@/constants/admin/offer-editor";
import {
  fieldTypes,
  maxOfferQuestions,
  maxQuestionLabelLength,
  optionTypes,
} from "@/constants/application";
import { proposalLocations } from "@/constants/proposals";
import type { OfferQuestionsProps, QuestionFieldsProps } from "@/types/offers/editor";
import { useTranslations } from "next-intl";

function QuestionFields({
  question,
  index,
  options,
  onChange,
  onRemove,
}: QuestionFieldsProps) {
  const t = useTranslations("adminOfferEditor.questions");

  return (
    <div className="mb-4 grid gap-2.5 border-b border-line py-4">
      <FormGrid>
        <Label variant="uppercase">
          {t("question", { index })}
          <Input
            value={question.label}
            onChange={(event) => onChange({ label: event.target.value })}
            maxLength={maxQuestionLabelLength}
            required
          />
        </Label>
        <SelectInput
          label={t("type")}
          value={question.type}
          onChange={(type) => onChange({ type })}
          options={options}
        />
      </FormGrid>
      {(optionTypes.has(question.type) || question.type === "checkbox") && (
        <Label variant="uppercase">
          {t("options")}
          <Textarea
            value={question.choices}
            onChange={(event) => onChange({ choices: event.target.value })}
            required={optionTypes.has(question.type)}
          />
        </Label>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Label variant="choice">
          <ChoiceInput
            checked={question.required}
            onChange={(event) => onChange({ required: event.target.checked })}
          />
          {t("required")}
        </Label>
        <Button variant="secondary" type="button" onClick={onRemove}>
          {t("remove", { index })}
        </Button>
      </div>
    </div>
  );
}

export function OfferQuestions({ questions, add, update, remove }: OfferQuestionsProps) {
  const t = useTranslations("adminOfferEditor.questions");
  const presets = useTranslations("adminOfferEditor.presets");
  const application = useTranslations("application");
  const limitReached = questions.length >= maxOfferQuestions;
  const existingLabels = new Set(questions.map(({ label }) => label.toLowerCase()));
  const options = fieldTypes.map((value) => ({
    value,
    label: application(`fieldTypes.${value}`),
  }));
  const presetChoices: Partial<Record<(typeof questionPresets)[number]["key"], string>> = {
    locality: [...proposalLocations, presets("otherLocality")].join("\n"),
    disability: (presets.raw("disabilityOptions") as string[]).join("\n"),
  };

  return (
    <Fieldset className="min-w-0 rounded border border-line p-4">
      <Legend variant="uppercase" className="px-2">{t("legend")}</Legend>
      <Paragraph>{t("intro")}</Paragraph>
      <div role="group" aria-label={t("presetList")} className="my-3 flex flex-wrap gap-2">
        {questionPresets.map(({ key, type }) => {
          const label = presets(key);
          return (
            <Button
              variant="compact"
              key={key}
              type="button"
              disabled={limitReached || existingLabels.has(label.toLowerCase())}
              onClick={() =>
                add({
                  label,
                  type,
                  choices: presetChoices[key] ?? "",
                  required: false,
                })
              }
            >
              {t("addPreset", { label })}
            </Button>
          );
        })}
      </div>
      {questions.map((question, index) => (
        <QuestionFields
          key={question.id}
          question={question}
          index={index + 1}
          options={options}
          onChange={(patch) => update(question.id, patch)}
          onRemove={() => remove(question.id)}
        />
      ))}
      <Button variant="secondary" type="button" disabled={limitReached} onClick={() => add()}>
        {t("add")}
      </Button>
    </Fieldset>
  );
}
